# 운명의 파편 - 개발 메모
- 모든 에셋은 CC0: LuizMelo(itch), UnitForge 샘플(OpenGameArt), Cole Foster Voxel Dungeon, OpenGameArt 닌자 팩.
- 에셋 재생성: python3 tools/build_assets.py (원본은 /downloads/mf2 하위, 저장소에는 가공본만 포함)
- 테스트: node test/sim.mjs, node test/progress.mjs (밸런스), node tools/shot.mjs "<쿼리>" out.png waitMs [evalJS]
- 디버그 쿼리: ?all=1&lv=N&form=all&go=R-S  /  ?tab=map|form|units
- 자원 이름: 오드. 게임 제목: 운명의 파편.
## 진행
- [x] 에셋 파이프라인, 전투 엔진, 아이소 렌더, 지도/편성/부대/전투 UI, 저장
- [ ] 밸런스 튜닝, 한글 폰트 실기 확인, 이펙트/연출 보강, 사운드(선택), 배포

## 17:50 정리 (06:00 보고용 푸시 내역)
- 9354c83 독 방어 무시 / 2e10e30 투기장 / c72e044 심연 탑 / 84579da HUD 라벨(한글 캡처로 발견) / 754ad62 상태이상 표시 / e61ea11 로고 / 96de92f 투사체 / 0591230 데미지 편차 / 13168a6 보상 계수 / 36a7c89 후반 스케일
- 시뮬(탐욕 봇, 1x): 지역 14 보스까지 약 1053분, 최대 재시도 9회.
- 미확인: 실기기 성능, 폰 폰트, 사용자 직접 플레이 느낌.

- 18:20 월드맵 경로선(점선, 클리어 구간 흰색) + 현재 위치 마커. 18:17 스크롤바/지역 배경 14종/18:18 월드맵 푸시(d25a429, c18cc0a).
- 19:20 월드맵: 잠긴 거점 ??? 표기, 클리어 별, 터치 팬 contain/overscroll 설정.
