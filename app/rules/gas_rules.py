def detect_loops(ast):

    issues = []
    ast_str = str(ast)

    # Basic loop detection
    if "for" in ast_str:
        issues.append({
            "type": "Loop Usage",
            "severity": "LOW",
            "reason": "Loop detected, may increase gas cost",
            "rule": "LOOP_DETECTED"
        })

    # Infinite loop detection
    if "while(true)" in ast_str or "while (true)" in ast_str:
        issues.append({
            "type": "Infinite Loop Risk",
            "severity": "HIGH",
            "reason": "Unbounded loop may exhaust gas",
            "rule": "INFINITE_LOOP"
        })

    return issues


def detect_storage_in_loop(ast):

    issues = []
    ast_str = str(ast)

    if "for" in ast_str and "storage" in ast_str:
        issues.append({
            "type": "Gas Inefficiency",
            "severity": "MEDIUM",
            "reason": "Storage variable used inside loop",
            "rule": "STORAGE_IN_LOOP"
        })

    return issues


def detect_gas_patterns(ast):

    issues = []
    ast_str = str(ast)

    # Dynamic array loop
    if "for" in ast_str and "length" in ast_str:
        issues.append({
            "type": "Dynamic Loop Risk",
            "severity": "MEDIUM",
            "reason": "Loop over dynamic array can be expensive",
            "rule": "DYNAMIC_ARRAY_LOOP"
        })

    # Heavy storage usage
    if ast_str.count("storage") > 5:
        issues.append({
            "type": "Heavy Storage Usage",
            "severity": "MEDIUM",
            "reason": "Frequent storage access increases gas cost",
            "rule": "STORAGE_OVERUSE"
        })

    # Missing view/pure
    if "function" in ast_str and "view" not in ast_str and "pure" not in ast_str:
        issues.append({
            "type": "Gas Optimization",
            "severity": "LOW",
            "reason": "Function could be marked view/pure",
            "rule": "MISSING_VIEW_PURE"
        })

    return issues


# AST-BASED LOOP DETECTION (ADVANCED)
def detect_loops_ast(ast):

    issues = []

    def traverse(node):
        if isinstance(node, dict):

            if node.get("type") == "ForStatement":
                issues.append({
                    "type": "Loop Usage",
                    "severity": "MEDIUM",
                    "reason": "For loop detected (AST-based)",
                    "rule": "AST_FOR_LOOP"
                })

            if node.get("type") == "WhileStatement":
                issues.append({
                    "type": "While Loop",
                    "severity": "MEDIUM",
                    "reason": "While loop detected (may be risky)",
                    "rule": "AST_WHILE_LOOP"
                })

            for key in node:
                traverse(node[key])

        elif isinstance(node, list):
            for item in node:
                traverse(item)

    traverse(ast)
    return issues