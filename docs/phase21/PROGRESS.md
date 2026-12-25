# Phase 2.1 進捗
状態：**完了**（2026-12-26 JST）。両端とも目標の90点以上で、重要な造形不一致はない（長野方95点、名古屋方97.5点）。内訳は `QA_REPORT.md`。

## 引き継ぎ時点からの流れ
1. 復旧ZIPの655ファイルが STATUS.json の SHA-256 と全一致することを確認して開始。
2. 依頼者の指摘「資料が少ない、形状もよくない」を受けて、実車写真77枚を集め、写真測量で両端の前頭を作り直した。
3. 依頼者の指摘「名古屋方の上部ライトの向き」「側面の ST・PT 表記」「ATS-PT は2010年頃から」を反映した。
4. 独立審査を4回と、直した所の再確認を2回行い、指摘を直した。
5. GLB・Web用GLB・Blenderマスター・レンダ・写真2枚を最終モデルで書き出し、展示ページの画像を撮り直した。

## できたもの
| 内容 | 場所 |
|---|---|
| 3D展示（6両編成） | `site/` |
| 高精細モデル、Web用モデル、編集用Blenderマスター | `exports/phase21/` |
| 高品質レンダ、写真2枚 | `docs/phase21/renders/`、`docs/phase21/photos/` |
| 実車・改善前・改善後の比較 | `docs/phase21/compare/` |
| 品質報告、既知の問題、変更履歴、資料一覧 | `docs/phase21/` の QA_REPORT・KNOWN_ISSUES・CHANGELOG・REFERENCES |
| 再開と再現の手順 | `docs/phase21/RECOVERY.md` |
| 次のフェーズへの引き継ぎ | `docs/phase22/HANDOFF.md` |

公開：依頼者の指示を受けて、2026-12-26（日本時間）に `main` へ反映し、https://newben120.github.io/383-Tokai/ を Phase 2.1 の完成版に更新した。公開前の版はコミット `ec8d467`。
