FLIP_MAP = {
    "a": "ɐ", "b": "q", "c": "ɔ", "d": "p", "e": "ǝ", "f": "ɟ", "g": "ƃ",
    "h": "ɥ", "i": "ᴉ", "j": "ɾ", "k": "ʞ", "l": "l", "m": "ɯ", "n": "u",
    "o": "o", "p": "d", "q": "b", "r": "ɹ", "s": "s", "t": "ʇ", "u": "n",
    "v": "ʌ", "w": "ʍ", "x": "x", "y": "ʎ", "z": "z"
}

def invert_case(text: str) -> str:
    """Swaps uppercase to lowercase and lowercase to uppercase."""
    return text.swapcase()

def alternating_case(text: str) -> str:
    """Alternates letter casing (aLtErNaTiNg)."""
    out, upper = [], False
    for ch in text:
        if ch.isalpha():
            out.append(ch.upper() if upper else ch.lower())
            upper = not upper
        else:
            out.append(ch)
    return "".join(out)

def flip_upside_down(text: str) -> str:
    """Reverses and maps characters to upside-down Unicode equivalents."""
    return "".join(FLIP_MAP.get(c.lower(), c) for c in reversed(text))

if __name__ == "__main__":
    sample = "Old Lane 17"
    print("Inverted:   ", invert_case(sample))
    print("Alternating:", alternating_case(sample))
    print("Flipped:    ", flip_upside_down(sample))
    assert invert_case("AbC") == "aBc"
