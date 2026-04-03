from app.parser.solidity_parser import parse_contract
from app.rules.security_rules import (
    detect_missing_require,
    detect_external_calls,
    detect_tx_origin,
    detect_arithmetic_risk,
    detect_selfdestruct,
    detect_reentrancy_advanced
)
from app.rules.gas_rules import (
    detect_loops,
    detect_storage_in_loop,
    detect_gas_patterns,
    detect_loops_ast
)
from app.scoring.scoring_engine import compute_score, classify_contract
from app.explain.explain_engine import generate_explanations

def deduplicate_issues(issues):
    unique = []
    seen = set()

    for issue in issues:
        key = (issue["type"], issue.get("function", ""), issue.get("rule", ""))

        if key not in seen:
            seen.add(key)
            unique.append(issue)

    return unique
def analyze_contract(file_path):

    ast = parse_contract(file_path)

    if "error" in ast:
        return {"error": ast["error"]}

    issues = []
    
    # Security rules
    issues += detect_reentrancy_advanced(ast)
    issues += detect_tx_origin(ast)
    issues += detect_external_calls(ast)
    issues += detect_missing_require(ast)
    issues += detect_arithmetic_risk(ast)
    issues += detect_selfdestruct(ast)
    

    # Gas rules
    issues += detect_loops(ast)
    issues += detect_storage_in_loop(ast)
    issues += detect_gas_patterns(ast)
    issues += detect_loops_ast(ast)

    issues = deduplicate_issues(issues)
    score = compute_score(issues)
    classification = classify_contract(score)
    explanations = generate_explanations(issues)
    
    return {
        "score": score,
        "classification": classification,
        "issues": issues,
        "explanations": explanations
    }

