import re

def find_matches(pattern: str, text: str) -> list[str]:
    """Finds all non-overlapping regex matches in text."""
    return re.findall(pattern, text, flags=re.IGNORECASE)

if __name__ == "__main__":
    sample = "Reach us at hello@oldlane17.com or dev@tools.oldlane17.com"
    emails = find_matches(r"\b[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}\b", sample)
    print("Matches:", emails)
    assert len(emails) == 2
