from solidity_parser import parser

def parse_contract(file_path):
    try:
        with open(file_path, 'r') as f:
            source = f.read()

        ast = parser.parse(source)
        return ast

    except Exception as e:
        return {"error": str(e)}