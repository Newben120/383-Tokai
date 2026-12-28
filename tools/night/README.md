# 真夜中の「しなの」

真夜中の森のカーブを、振り子で車体を傾けながら向かってくる383系A4編成(長野方が先頭)を、レイトレーシングで1枚の写真にするスクリプトです。`site/` は変更しません。

```bash
tools/night/shoot.sh            # 本番（2880x1920）
tools/night/shoot.sh 900x600 6  # 試し撮り
```

完成写真は [`docs/photos/383_midnight_curve.jpg`](../../docs/photos/383_midnight_curve.jpg)。

| ファイル | 役割 |
| --- | --- |
| `night_scene.py` | 線路・地形・杉林・架線・月と星空・列車の灯りを組み立てて撮影 |
| `night.json` | カメラ、明るさ、カーブなどの設定。`--set 'key=値;…'` で一時的に変更可 |
| `finish_night.py` / `grade.json` | 星、谷の靄、レンズとフィルムの仕上げ |
| `shoot.sh` | 書き出しから仕上げまで一括実行 |

- 車両は `tools/rain/export_curve.mjs` を `RADIUS=320 CANT=105 SPEED=95 TIME=night` で書き出したもの。車体の傾きは線路に対して5度。
- カーブは列車のすぐ前方で直線に移る(`ease`)ため、先頭車が正面寄りに、後ろの車両が右へ曲がって見えます。カントも同じ区間でなくなります。
- 運転台の後ろは、夜間に遮光幕を下ろした想定です。
- 風景は実在の場所ではなく、木曽路をイメージした創作です。
- 明るさは `moon` の3番目の値、`sky`、`windows`、`beam` で調整します。
