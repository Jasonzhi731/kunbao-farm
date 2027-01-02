# 睏寶農場速查

《跑跑卡丁車 RUSH+》睏寶農場的查詢網站：作物、動物、魚塘、主屋、餐廳與水族箱資料，加上澆水計時器。

網址：<https://jasonzhi731.github.io/kunbao-farm/>

## 檔案

| 檔案 | 內容 |
| --- | --- |
| `index.html` | 頁面骨架與 iOS 主畫面圖示／網站中繼資料 |
| `manifest.webmanifest` | 網頁應用程式清單（iPhone／Android 主畫面圖示與標題） |
| `app.css` | 樣式（手機、平板、桌面，四時天色主題） |
| `app.js` | 畫面、搜尋、排序篩選、田地計時 |
| `art.js` | 田地植物成長、動物、魚塘與圖鑑迷你圖示繪圖引擎 |
| `assets/` | Q 版頁首插畫、農田／牧場／魚塘手繪背景、15 科植物階段與田地道具精靈圖、UI 圖示精靈圖 |
| `timer.js` | 澆水與餵食的計算公式，沒有畫面，可以單獨用 node 測試 |
| `data.js` | 所有資料。遊戲更新時，在對應的表加一列即可 |

純靜態網頁，不需要建置。本機預覽：在這個資料夾執行 `python3 -m http.server`，再開 `http://localhost:8000/`。

田地紀錄存在使用者自己的瀏覽器，不會上傳。

## 資料來源

- 巴哈姆特〈[【攻略】睏寶農場相關攻略資訊](https://m.gamer.com.tw/forum/C.php?bsn=36872&snA=6323)〉，作者三國o小智o
- 文內的[澆水計時試算表](https://docs.google.com/spreadsheets/d/1CTBNWJpgbznRPKgKgNrL3H8GZF6Qmw77KZlDF3emNKQ)

試算表只到 105 等，文章圖片到 165 等，兩者不同時以圖片為準。原表疑似筆誤的數字照錄，並在網頁上標「疑」。

非官方網站，與遊戲公司無關。遊戲名稱與內容的權利屬於原權利人。
