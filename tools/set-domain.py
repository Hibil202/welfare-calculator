#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""배포 주소를 한 번에 반영합니다.

사용법:
    python3 tools/set-domain.py https://welfare-calculator.pages.dev

sitemap.xml 과 robots.txt 의 example.com 을 실제 주소로 바꿉니다.
"""
import sys, pathlib

BASE = pathlib.Path(__file__).resolve().parent.parent
PLACEHOLDER = 'https://example.com'
TARGETS = ['sitemap.xml', 'robots.txt']


def main():
    if len(sys.argv) != 2 or not sys.argv[1].startswith('http'):
        print(__doc__)
        return 1
    domain = sys.argv[1].rstrip('/')
    changed = []
    for name in TARGETS:
        p = BASE / name
        if not p.exists():
            continue
        text = p.read_text(encoding='utf-8')
        if PLACEHOLDER not in text:
            print('%s: 이미 바뀐 것 같습니다 (건너뜀)' % name)
            continue
        p.write_text(text.replace(PLACEHOLDER, domain), encoding='utf-8')
        changed.append(name)
    print('반영:', ', '.join(changed) if changed else '없음')
    print('주소:', domain)
    return 0


if __name__ == '__main__':
    sys.exit(main())
