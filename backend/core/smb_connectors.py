import io
import re
import xml.etree.ElementTree as ET
import pandas as pd
import requests
from typing import Dict, Any, Optional

class SMBDataConnectors:
    """
    Connectors for Small & Medium Business (SMB) data sources:
    - SQL Databases (PostgreSQL, MySQL, SQLite, MS SQL)
    - Tally ERP 9 / TallyPrime XML Gateway & File Parser
    - Google Sheets / Cloud CSV URLs
    - REST API Endpoints
    """

    @staticmethod
    def load_from_sql(connection_string: str, query: str) -> Dict[str, Any]:
        """Connect to SQL database and return DataFrame."""
        try:
            from sqlalchemy import create_engine
            engine = create_engine(connection_string)
            df = pd.read_sql_query(query, engine)
            return {
                "success": True,
                "data": df,
                "row_count": len(df),
                "columns": list(df.columns),
                "message": f"Successfully loaded {len(df)} rows from SQL query."
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"SQL Connection Error: {str(e)}"
            }

    @staticmethod
    def parse_tally_xml(xml_content: str) -> Dict[str, Any]:
        """
        Parses Tally ERP9 / TallyPrime XML Daybook or Ledger export
        into a clean structured tabular DataFrame.
        """
        try:
            root = ET.fromstring(xml_content)
            records = []
            
            # Find all VOUCHER elements
            vouchers = root.findall(".//VOUCHER")
            if not vouchers:
                # Check for alternative tags in Tally XML
                vouchers = root.findall(".//TALLYMESSAGE/VOUCHER")

            for v in vouchers:
                vch_type = v.findtext("VOUCHERTYPENAME", "Unknown")
                date = v.findtext("DATE", "")
                vch_no = v.findtext("VOUCHERNUMBER", "")
                party = v.findtext("PARTYLEDGERNAME", v.findtext("PARTYNAME", "Unknown"))
                narration = v.findtext("NARRATION", "")
                
                # Ledger entries inside voucher
                all_ledger_entries = v.findall(".//ALLLEDGERENTRIES.LIST")
                total_amount = 0.0
                ledgers_involved = []
                for entry in all_ledger_entries:
                    ledger_name = entry.findtext("LEDGERNAME", "")
                    amount_str = entry.findtext("AMOUNT", "0")
                    try:
                        amt = float(amount_str)
                    except ValueError:
                        amt = 0.0
                    if ledger_name and ledger_name != party:
                        ledgers_involved.append(ledger_name)
                    total_amount = max(total_amount, abs(amt))

                records.append({
                    "Voucher_No": vch_no,
                    "Date": date,
                    "Voucher_Type": vch_type,
                    "Party_Name": party,
                    "Particulars": ", ".join(ledgers_involved) if ledgers_involved else "General",
                    "Net_Amount": total_amount,
                    "Narration": narration
                })

            if not records:
                # If XML didn't have standard Tally tags, attempt generic table parsing
                return {
                    "success": False,
                    "error": "No recognizable Tally VOUCHER records found in the uploaded XML."
                }

            df = pd.DataFrame(records)
            return {
                "success": True,
                "data": df,
                "row_count": len(df),
                "columns": list(df.columns),
                "message": f"Successfully parsed {len(df)} Tally voucher transactions."
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to parse Tally XML: {str(e)}"
            }

    @staticmethod
    def connect_tally_live_gateway(host: str = "http://localhost:9000", company_name: str = "") -> Dict[str, Any]:
        """
        Connects directly to local Tally Prime / ERP 9 XML Gateway (ODBC/HTTP interface).
        """
        tally_request_xml = """<ENVELOPE>
            <HEADER><TALLYREQUEST>Export Data</TALLYREQUEST></HEADER>
            <BODY>
                <EXPORTDATA>
                    <REQUESTDESC>
                        <REPORTNAME>Voucher Register</REPORTNAME>
                        <STATICVARIABLES>
                            <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                        </STATICVARIABLES>
                    </REQUESTDESC>
                </EXPORTDATA>
            </BODY>
        </ENVELOPE>"""
        try:
            resp = requests.post(host, data=tally_request_xml, timeout=5)
            if resp.status_code == 200:
                return SMBDataConnectors.parse_tally_xml(resp.text)
            else:
                return {
                    "success": False,
                    "error": f"Tally Gateway returned status {resp.status_code}. Ensure Tally is running with ODBC enabled on port 9000."
                }
        except Exception as ex:
            return {
                "success": False,
                "error": f"Could not connect to Tally Gateway at {host}: {str(ex)}. Ensure Tally is open with Gateway enabled, or upload an exported Daybook CSV/XML directly."
            }

    @staticmethod
    def load_from_url(url: str) -> Dict[str, Any]:
        """Loads dataset from Google Sheets / public CSV/Excel URL."""
        try:
            # Handle Google Sheets view link conversion to CSV export
            if "docs.google.com/spreadsheets" in url and "/export" not in url:
                url = re.sub(r"/edit.*", "/export?format=csv", url)

            resp = requests.get(url, timeout=15)
            if resp.status_code != 200:
                return {"success": False, "error": f"HTTP {resp.status_code} fetching URL"}

            content = resp.content
            # Try reading as CSV then Excel
            try:
                df = pd.read_csv(io.BytesIO(content))
            except Exception:
                df = pd.read_excel(io.BytesIO(content))

            return {
                "success": True,
                "data": df,
                "row_count": len(df),
                "columns": list(df.columns),
                "message": f"Successfully loaded {len(df)} rows from cloud URL."
            }
        except Exception as ex:
            return {
                "success": False,
                "error": f"Failed to load dataset from URL: {str(ex)}"
            }
