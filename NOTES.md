# 운명의 파편 - 개발 메모
- 모든 에셋은 CC0: LuizMelo(itch), UnitForge 샘플(OpenGameArt), Cole Foster Voxel Dungeon, OpenGameArt 닌자 팩.
- 에셋 재생성: python3 tools/build_assets.py (원본은 /downloads/mf2 하위, 저장소에는 가공본만 포함)
- 테스트: node test/sim.mjs, node test/progress.mjs (밸런스), node tools/shot.mjs "<쿼리>" out.png waitMs [evalJS]
- 디버그 쿼리: ?all=1&lv=N&form=all&go=R-S  /  ?tab=map|form|units
- 자원 이름: 오드. 게임 제목: 운명의 파편.
## 진행
- [x] 에셋 파이프라인, 전투 엔진, 아이소 렌더, 지도/편성/부대/전투 UI, 저장
- [ ] 밸런스 튜닝, 한글 폰트 실기 확인, 이펙트/연출 보강, 사운드(선택), 배포
