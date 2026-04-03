def suggest_fix(issue_type):

    fixes = {
        "Reentrancy": "Use Checks-Effects-Interactions pattern (update state before external call)",
        "Missing Validation": "Add require() statements",
        "Gas Inefficiency": "Avoid storage access in loops",
        "Loop Usage": "Optimize loops or reduce iterations"
    }

    return fixes.get(issue_type, "No suggestion available")


def generate_explanations(issues):

    explanations = []

    for issue in issues:

        fix = "No suggestion available"

        if issue["rule"] == "REENTRANCY":
            fix = "Follow Checks-Effects-Interactions pattern: update state before external call"

        elif issue["rule"] == "TX_ORIGIN_ATTACK":
            fix = "Use msg.sender instead of tx.origin for authentication"

        elif issue["rule"] == "MISSING_REQUIRE":
            fix = "Add require() validation for inputs"

        elif issue["rule"] == "AST_EXTERNAL_CALL":
            fix = "Avoid low-level calls or ensure proper checks"

        elif issue["rule"] == "ARITHMETIC_OVERFLOW":
            fix = "Use Solidity >=0.8 or SafeMath library"

        elif issue["rule"] == "SELFDESTRUCT_RISK":
            fix = "Restrict selfdestruct with access control"

        explanations.append({
            "issue": issue["type"],
            "severity": issue["severity"],
            "why": issue["reason"],
            "rule_triggered": issue["rule"],
            "impact": "May cause vulnerability or inefficiency",
            "fix": fix
        })

    return explanations