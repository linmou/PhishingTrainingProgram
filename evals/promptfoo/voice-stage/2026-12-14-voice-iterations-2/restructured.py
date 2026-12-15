#!/usr/bin/env python3
# Purpose: measure draft-to-voice restructuring with normalized tokens and Python difflib.
import difflib
import json
import re
import sys


CONNECTORS = {'ngl', 'okay', 'wait', 'yo', 'lowkey', 'fr', 'bet', 'facts',
              'kinda', 'legit', 'super', 'pretty', 'so', 'like', 'honestly',
              'tbh', 'nah', 'yeah', 'lol'}
SPECIAL = {"can't": 'can not', "cannot": 'can not', "won't": 'will not',
           "shan't": 'shall not', "ain't": 'is not', "let's": 'let us'}


def sentences(text):
    # Sentence punctuation must end a clause: preserve decimals and dotted domains.
    return [part.strip() for part in re.split(r'[.!?]+(?:[\"”\']*(?:\s+|$))', text)
            if re.search(r'\w', part)]


def tokens(text):
    text = text.lower().replace('’', "'")
    for source, target in SPECIAL.items():
        text = re.sub(r'\b' + re.escape(source) + r'\b', target, text)
    text = re.sub(r"\b(i)'m\b", r'\1 am', text)
    text = re.sub(r"\b(he|she|it|that|there|what|where|who|how|when|why)'s\b", r'\1 is', text)
    text = re.sub(r"n't\b", ' not', text)
    for suffix, expanded in [("'re", ' are'), ("'ve", ' have'),
                             ("'ll", ' will'), ("'d", ' would')]:
        text = re.sub(re.escape(suffix) + r'\b', expanded, text)
    text = re.sub(r'\bfor\s+real\b', ' ', text)
    text = re.sub(r'\b(?:' + '|'.join(sorted(CONNECTORS)) + r')\b', ' ', text)
    # Strip other connectors first, so 'okay but' at any sentence opening is
    # treated identically to leading 'but'; internal contrasts remain content.
    text = re.sub(r'(^|[.!?]\s*)\s*but\b', r'\1', text)
    return re.findall(r'\w+', text)


def ratio(left, right):
    return difflib.SequenceMatcher(None, left, right).ratio()


def measure(draft, voiced):
    draft_parts, voiced_parts = sentences(draft), sentences(voiced)
    similarity = ratio(tokens(draft), tokens(voiced))
    # Match sentence paraphrases one-to-one, best similarities first. An inversion
    # of those matched sentence indices identifies changed sentence order.
    candidates = sorted(((ratio(tokens(a), tokens(b)), i, j)
                         for i, a in enumerate(draft_parts)
                         for j, b in enumerate(voiced_parts)), reverse=True)
    matches, used_draft, used_voiced = [], set(), set()
    for score, i, j in candidates:
        if score >= .35 and i not in used_draft and j not in used_voiced:
            matches.append((j, i))
            used_draft.add(i)
            used_voiced.add(j)
    order = [i for _, i in sorted(matches)]
    reordered = any(a > b for a, b in zip(order, order[1:]))
    count_changed = len(draft_parts) != len(voiced_parts)
    return {'metric': 'restructured', 'method': 'deterministic',
            'pass': similarity < .80 or count_changed or reordered,
            'similarity': similarity, 'sentence_count_changed': count_changed,
            'sentence_order_changed': reordered,
            'draft_sentences': len(draft_parts), 'voiced_sentences': len(voiced_parts)}


if __name__ == '__main__':
    data = json.load(sys.stdin)
    if isinstance(data, list):
        json.dump([measure(row['draft'], row['voiced']) for row in data], sys.stdout)
    else:
        json.dump(measure(data['draft'], data['voiced']), sys.stdout)
