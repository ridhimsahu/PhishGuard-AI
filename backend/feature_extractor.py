"""
PHISHGUARD — Lexical & Structural Feature Extractor
Extracts 12 deterministic cybersecurity feature vectors from target URLs
"""

import math
import re
from urllib.parse import urlparse

PROTECTED_BRANDS = [
    "paypal", "microsoft", "google", "netflix", "amazon", "apple", "chase",
    "bankofamerica", "wellsfargo", "facebook", "instagram", "github", "dropbox",
    "spotify", "discord", "steam", "adobe", "docusign", "coinbase", "binance"
]

URGENCY_KEYWORDS = [
    "login", "signin", "verify", "verification", "secure", "security", "update",
    "billing", "invoice", "payment", "passwd", "password", "credential", "suspend",
    "suspended", "alert", "warning", "unlock", "confirm", "account", "support"
]

SUSPICIOUS_TLDS = ["xyz", "top", "info", "site", "online", "live", "club", "vip", "icu", "click"]

def calculate_entropy(text: str) -> float:
    """Calculates Shannon entropy of a string."""
    if not text:
        return 0.0
    freq = {}
    for char in text:
        freq[char] = freq.get(char, 0) + 1
    entropy = 0.0
    length = len(text)
    for count in freq.values():
        p = count / length
        entropy -= p * math.log2(p)
    return round(entropy, 4)

def levenshtein_distance(s1: str, s2: str) -> int:
    """Computes minimum edit distance between two strings."""
    if len(s1) < len(s2):
        return levenshtein_distance(s2, s1)
    if len(s2) == 0:
        return len(s1)
    previous_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        current_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row
    return previous_row[-1]

def min_brand_distance(domain: str) -> int:
    """Finds the minimum distance to known legitimate brand strings."""
    clean_domain = domain.lower().split(".")[0]
    min_dist = 999
    for brand in PROTECTED_BRANDS:
        dist = levenshtein_distance(clean_domain, brand)
        if dist < min_dist:
            min_dist = dist
    return min_dist

class FeatureExtractor:
    FEATURE_NAMES = [
        "url_length",
        "entropy",
        "dots_count",
        "subdomain_depth",
        "has_ip",
        "suspicious_tld",
        "hyphen_count",
        "digit_count",
        "levenshtein_min_distance",
        "urgency_keyword_count",
        "has_at_symbol",
        "path_depth"
    ]

    @classmethod
    def extract_features(cls, raw_url: str) -> dict:
        """Extracts 12 numerical features from a URL string."""
        url = raw_url.strip()
        if not re.match(r"^https?://", url, re.IGNORECASE):
            url = "https://" + url

        parsed = urlparse(url)
        netloc = parsed.netloc.lower()
        path = parsed.path.lower()
        full_url = url.lower()

        # 1. URL Length
        url_length = len(full_url)

        # 2. Entropy
        entropy = calculate_entropy(full_url)

        # 3. Dots count
        dots_count = full_url.count(".")

        # 4. Subdomain depth
        domain_parts = netloc.split(".")
        subdomain_depth = max(0, len(domain_parts) - 2)

        # 5. Has IP address
        has_ip = 1 if re.search(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$", netloc) else 0

        # 6. Suspicious TLD
        tld = domain_parts[-1] if domain_parts else ""
        suspicious_tld = 1 if tld in SUSPICIOUS_TLDS else 0

        # 7. Hyphen count
        hyphen_count = full_url.count("-")

        # 8. Digit count
        digit_count = sum(1 for c in full_url if c.isdigit())

        # 9. Levenshtein min distance
        lev_dist = min_brand_distance(netloc)

        # 10. Urgency keyword count
        urgency_count = sum(1 for kw in URGENCY_KEYWORDS if kw in full_url)

        # 11. Has '@' symbol
        has_at_symbol = 1 if "@" in full_url else 0

        # 12. Path depth
        path_segments = [p for p in path.split("/") if p]
        path_depth = len(path_segments)

        return {
            "url_length": float(url_length),
            "entropy": float(entropy),
            "dots_count": float(dots_count),
            "subdomain_depth": float(subdomain_depth),
            "has_ip": float(has_ip),
            "suspicious_tld": float(suspicious_tld),
            "hyphen_count": float(hyphen_count),
            "digit_count": float(digit_count),
            "levenshtein_min_distance": float(lev_dist),
            "urgency_keyword_count": float(urgency_count),
            "has_at_symbol": float(has_at_symbol),
            "path_depth": float(path_depth)
        }

    @classmethod
    def extract_vector(cls, raw_url: str) -> list:
        features = cls.extract_features(raw_url)
        return [features[name] for name in cls.FEATURE_NAMES]
