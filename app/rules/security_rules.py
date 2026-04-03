def is_external_call(node):

    if isinstance(node, dict):

        # Detect MemberAccess anywhere in tree
        if node.get("type") == "MemberAccess":
            member = node.get("memberName", "")

            if member in ["call", "delegatecall", "callcode", "transfer", "send"]:
                return True

        # Keep traversing deeply
        for key in node:
            if is_external_call(node[key]):
                return True

    elif isinstance(node, list):
        for item in node:
            if is_external_call(item):
                return True

    return False

def is_state_update(node):

    if isinstance(node, dict):

        #  Detect assignment via BinaryOperation "="
        if node.get("type") == "BinaryOperation":
            if node.get("operator") == "=":
                return True

        for key in node:
            if is_state_update(node[key]):
                return True

    elif isinstance(node, list):
        for item in node:
            if is_state_update(item):
                return True

    return False
def is_low_level_call(node):

    if isinstance(node, dict):

        # Detect MemberAccess like .call, .delegatecall
        if node.get("type") == "MemberAccess":
            member = node.get("memberName", "")

            if member in ["call", "delegatecall", "callcode"]:
                return True

        # Recursively check deeper
        for key in node:
            if is_low_level_call(node[key]):
                return True

    elif isinstance(node, list):
        for item in node:
            if is_low_level_call(item):
                return True

    return False
def detect_reentrancy_advanced(ast):

    issues = []

    for contract in ast.get('children', []):
        for item in contract.get('subNodes', []):

            if item.get('type') == 'FunctionDefinition':

                statements = item.get("body", {}).get("statements", [])

                external_call_index = -1
                state_update_indices = []

                for i, stmt in enumerate(statements):

                    if is_external_call(stmt):
                        external_call_index = i

                    if is_state_update(stmt):
                        state_update_indices.append(i)

                # KEY FIX: check ANY state update AFTER call
                if external_call_index != -1:
                    for idx in state_update_indices:
                        if idx > external_call_index:
                            issues.append({
                                "type": "Reentrancy Vulnerability",
                                "severity": "HIGH",
                                "reason": "External call before state update",
                                "function": item.get("name"),
                                "rule": "REENTRANCY"
                            })
                            break

    return issues

def has_require(node):

    if isinstance(node, dict):

        # Detect require(...) call
        if node.get("type") == "FunctionCall":
            expression = node.get("expression", {})
            if "require" in str(expression):
                return True

        # Recursively check all children
        for key in node:
            if has_require(node[key]):
                return True

    elif isinstance(node, list):
        for item in node:
            if has_require(item):
                return True

    return False
def detect_missing_require(ast):

    issues = []

    for contract in ast.get('children', []):
        for item in contract.get('subNodes', []):

            if item.get('type') == 'FunctionDefinition':

                body_node = item.get('body', {})

                # Ignore empty/simple functions
                if not body_node or body_node == {}:
                    continue

                body_str = str(body_node)

                # NEW: AST-based require detection
                has_req = has_require(body_node)

                # Only flag if NO require AND has logic
                params = item.get("parameters", {}).get("parameters", [])

                if not has_req and params:
                    if "=" in body_str or "call" in body_str:

                        issues.append({
                        "type": "Missing Validation",
                        "severity": "MEDIUM",
                        "reason": "No input validation found",
                        "function": item.get('name'),
                        "rule": "MISSING_REQUIRE"
                    })

    return issues

# AST-based external call detection
def detect_external_calls(ast):

    issues = []

    def traverse(node, current_function=None):

        if isinstance(node, dict):

            # Track function context
            if node.get("type") == "FunctionDefinition":
                current_function = node.get("name")

            if node.get("type") == "FunctionCall":

                expression = node.get("expression", {})

                if "call" in str(expression):
                    issues.append({
                        "type": "External Call Detected",
                        "severity": "MEDIUM",
                        "reason": "Low-level call detected via AST",
                        "rule": "AST_EXTERNAL_CALL",
                        "function": current_function
                    })

            for key in node:
                traverse(node[key], current_function)

        elif isinstance(node, list):
            for item in node:
                traverse(item, current_function)

    traverse(ast)
    return issues


# Advanced Rule 1: tx.origin
def detect_tx_origin(ast):

    issues = []

    def traverse(node, current_function=None):

        if isinstance(node, dict):

            if node.get("type") == "FunctionDefinition":
                current_function = node.get("name")

            if node.get("type") == "MemberAccess":
                if node.get("memberName") == "origin":
                    if "tx" in str(node.get("expression", {})):
                        issues.append({
                            "type": "tx.origin Usage",
                            "severity": "HIGH",
                            "reason": "tx.origin is unsafe for authentication",
                            "function": current_function,
                            "rule": "TX_ORIGIN_ATTACK"
                        })

            for key in node:
                traverse(node[key], current_function)

        elif isinstance(node, list):
            for item in node:
                traverse(item, current_function)

    traverse(ast)
    return issues


# Advanced Rule 2: Arithmetic risk
def detect_arithmetic_risk(ast):

    issues = []
    ast_str = str(ast)

    # Only flag for older Solidity versions
    if "pragma solidity ^0.5" in ast_str or "pragma solidity ^0.4" in ast_str:

        if ("+" in ast_str or "-" in ast_str) and "SafeMath" not in ast_str:

            issues.append({
                "type": "Arithmetic Risk",
                "severity": "MEDIUM",
                "reason": "Arithmetic operations without safety checks (pre-0.8 Solidity)",
                "rule": "ARITHMETIC_OVERFLOW"
            })

    return issues


# Advanced Rule 3: selfdestruct
def detect_selfdestruct(ast):

    issues = []
    ast_str = str(ast)

    if "selfdestruct" in ast_str:
        issues.append({
            "type": "Selfdestruct Usage",
            "severity": "HIGH",
            "reason": "Contract can be destroyed",
            "rule": "SELFDESTRUCT_RISK"
        })

    return issues

