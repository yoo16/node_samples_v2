import express from 'express';
import dotenv from 'dotenv';
import expressLayouts from 'express-ejs-layouts';
import { shop } from './data/shop.js';
import { items } from './data/items.js';
import { categories } from './data/categories.js';
import { news } from './data/news.js';

// .env の読み込み
dotenv.config();
const host = process.env.HOST || 'localhost';
const port = process.env.PORT || 3000;

// Express アプリの作成
const app = express();

// 静的ファイル（CSS・画像・解説ページ）を public/ から配信する
app.use(express.static('public'));

// テンプレートエンジンを EJS にする（テンプレートは views/ に置く）
app.set('view engine', 'ejs');

// レイアウトを有効にする（ルーティングより前に書く）
app.use(expressLayouts);
app.set('layout', 'layout'); // views/layout.ejs

// 全ページで使う値は app.locals に入れる
app.locals.siteName = process.env.SITE_NAME;

// ===================================================================
// ルーティング
// ===================================================================

// トップページ
app.get('/', (req, res) => {
  // 新作（isNew が true）のメニューだけを取り出す
  const newItems = items.filter((item) => item.isNew);
  // レンダリング：タイトル、ショップ情報、ニュース、新作メニューをテンプレートに渡す
  res.render('index', { title: 'トップ', shop, news, newItems });
});

// メニュー一覧
app.get('/menu', (req, res) => {
  // レンダリング：タイトル、カテゴリ、メニューをテンプレートに渡す
  res.render('menu/index', { title: 'メニュー', categories, items });
});

// メニュー詳細（例: /menu/2）
app.get('/menu/:id', (req, res) => {
  // メニューの検索
  const item = items.find((i) => i.id == req.params.id);
  const title = item ? item.name : 'メニューが見つかりません';
  // メニューが見つからなければ 404 を返す
  if (!item) res.status(404).send('メニューが見つかりません');
  // カテゴリを取得する（存在しない場合は undefined になる）
  const category = item && categories.find((c) => c.id === item.category);
  // レンダリング：タイトル、メニュー、カテゴリをテンプレートに渡す
  res.render('menu/show', { title, item, category });
});

// サーバの起動
app.listen(port, host, () => {
  console.log(`Server listen: http://${host}:${port}`);
  console.log(`解説: http://${host}:${port}/guide/`);
});
