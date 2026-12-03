// 테스트용: 환경변수로 밸런스 상수를 덮어씀. 반드시 data.js보다 먼저 import (data.js 상수는 로드 시점에 읽힘)
for (const k of ['RWD', 'DIFF', 'LATE', 'HPL', 'HPX', 'ATX', 'EA', 'TIERK', 'TIERLOW', 'LCNT', 'BOSSE', 'GROWLOW', 'STARTR', 'R4X']) if (process.env[k] !== undefined && process.env[k] !== '') globalThis[k] = +process.env[k];
