# MANALAB — 学習・研究ポータル

忘却曲線 SRS・アクティブ・リコール・全6科目試験対策・Anki `.apkg` 書き出し・スマートフォン PWA・GitHub クラウド同期を備えた統合学習ポータルです。

## 収録コンテンツ（全6科目＋横断復習スタジオ）
- **復習スタジオ (`review-studio.html`)**: 全科目横断 SRS キュー・忘却曲線シミュレーション・確信度キャリブレーション・誤答原因分析・A4直前印刷シート
- **BoSC 参考文献まとめ (`bosc-portal/`)**: ゼミ発表リファレンス・図解・想定Q&Aリハーサル
- **データベース工学問題集 (`db-quest/`)**: 全5単元講義（赤シート対応）＆ 全35問演習（ソースは `db-rpg-quest/`）
- **データマイニング問題集 (`dm-quiz/`)**: 全9単元講義 ＆ 全43問・インタラクティブラボ
- **音響工学応用 期末対策 (`acoustics-exam/`)**: 記述大問対策・確認テスト32問・残響シミュレータ
- **物理の世界と先端技術 (`physics-10-11/`)**: 第10〜12回講義・予想問題・物理シミュレータ
- **カード名当てクイズ (`card-quiz/`)**: 341枚図鑑 ＆ 大会対策クイズ

## ローカル起動（Mac）
- PC単体で開く: `ポータルを開く.command` をダブルクリック
- 同じ Wi-Fi のスマホから開く: `スマホで開く.command` をダブルクリック

## GitHub Pages でスマホ外出先から使う
1. このリポジトリを GitHub にプッシュします（Mac では `GitHubへ同期.command` をダブルクリックするだけでもOK）。
2. GitHub リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定します。
3. 自動デプロイ完了後、発行された `https://<username>.github.io/<repo>/` を iPhone / Android で開き、「ホーム画面に追加」すると全画面アプリ（PWA）として使えます。

## Mac ⇔ スマホ 学習データ同期（GitHub Secret Gist）
- MANALAB 内の **「🐙 GitHub同期」** から `gist` スコープ付きの Personal Access Token を設定すると、全6科目の進捗・SRS復習スケジュール・マイメモ・付箋を非公開の Secret Gist で差分マージ同期できます。
- トークンは各ブラウザの `localStorage` にのみ保存され、Gist やリポジトリへは送信されません。
