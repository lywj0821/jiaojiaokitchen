import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, Heart, ChefHat, Utensils, X, Send, Copy, 
  Flame, Plus, Trash2, Edit2, Camera, Lock, Save, Image as ImageIcon, Loader2, Sparkles, Wand2
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, 
  onSnapshot, query, serverTimestamp 
} from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// =================================================================
// 🔴 请在这里填入你的配置 (保留引号)
// =================================================================

const apiKey = "AIzaSyDK4bDdE-HZ6caSUk72q_kDQhhBlj8ipzo"; // 如果没有，可以先不填，只是AI功能不能用

const firebaseConfig = {
  apiKey: "AIzaSyDzDL2kF6ncM6WT9_dSFG0GxVl5FAkvJws",

  authDomain: "jiaojiaokitchen-d6504.firebaseapp.com",

  projectId: "jiaojiaokitchen-d6504",

  storageBucket: "jiaojiaokitchen-d6504.firebasestorage.app",

  messagingSenderId: "761403194466",

  appId: "1:761403194466:web:74e22e4a9684309a41253b",

  measurementId: "G-YZ95B30WVJ"
};

// =================================================================
// 🎨 内置样式表 (自动生效，不用管)
// =================================================================
const styles = `
  :root { --primary: #f43f5e; --bg: #fff1f2; --text: #334155; --white: #ffffff; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: var(--bg); color: var(--text); }
  * { box-sizing: border-box; }
  .app-container { max-width: 600px; margin: 0 auto; min-height: 100vh; position: relative; padding-bottom: 80px; background: var(--bg); }
  .header { position: sticky; top: 0; background: rgba(255,255,255,0.9); backdrop-filter: blur(10px); padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; z-index: 100; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
  .title-area h1 { margin: 0; font-size: 1.2rem; color: var(--primary); display: flex; align-items: center; gap: 5px; }
  .title-area p { margin: 2px 0 0; font-size: 0.75rem; color: #64748b; }
  .icon-btn { border: none; background: none; padding: 8px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
  .icon-btn:hover { background-color: #ffe4e6; transform: scale(1.05); }
  .icon-btn.primary { background: var(--primary); color: white; }
  .category-scroll { display: flex; overflow-x: auto; padding: 10px 20px; gap: 10px; scrollbar-width: none; }
  .cat-btn { border: none; padding: 8px 16px; border-radius: 20px; font-size: 0.9rem; white-space: nowrap; cursor: pointer; background: white; color: #64748b; transition: all 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
  .cat-btn.active { background: var(--primary); color: white; transform: scale(1.05); box-shadow: 0 4px 10px rgba(244, 63, 94, 0.3); }
  .menu-grid { display: grid; grid-template-columns: 1fr; gap: 15px; padding: 10px 20px; }
  .dish-card { background: white; border-radius: 16px; padding: 15px; display: flex; gap: 15px; box-shadow: 0 2px 5px rgba(0,0,0,0.02); border: 1px solid #f1f5f9; transition: all 0.2s; }
  .dish-img { width: 80px; height: 80px; border-radius: 12px; background: #fff1f2; display: flex; align-items: center; justify-content: center; font-size: 2rem; object-fit: cover; flex-shrink: 0; overflow: hidden; }
  .dish-img img { width: 100%; height: 100%; object-fit: cover; }
  .dish-info { flex: 1; display: flex; flex-col; justify-content: space-between; }
  .dish-name { margin: 0; font-size: 1.1rem; font-weight: 600; color: #1e293b; }
  .dish-desc { font-size: 0.8rem; color: #94a3b8; margin: 4px 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .dish-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
  .price-tag { font-size: 0.75rem; background: #fff1f2; color: var(--primary); padding: 4px 8px; border-radius: 6px; font-weight: 600; }
  .add-btn { background: var(--primary); color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; cursor: pointer; border: none; }
  .float-cart { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: #1e293b; color: white; padding: 12px 24px; border-radius: 50px; display: flex; align-items: center; justify-content: space-between; width: 90%; max-width: 400px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); cursor: pointer; z-index: 200; }
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999; display: flex; align-items: center; justify-content: center; padding: 20px; backdrop-filter: blur(2px); }
  .modal { background: white; border-radius: 24px; padding: 24px; width: 100%; max-width: 400px; max-height: 80vh; overflow-y: auto; animation: popIn 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28); }
  .input-field { width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 15px; font-size: 1rem; outline: none; transition: border 0.2s; }
  .input-field:focus { border-color: var(--primary); }
  .btn { width: 100%; padding: 12px; border-radius: 12px; border: none; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: opacity 0.2s; }
  .btn-primary { background: var(--primary); color: white; }
  .btn-secondary { background: #f1f5f9; color: #475569; }
  .error-box { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; padding: 15px; border-radius: 12px; margin: 20px; font-size: 0.9rem; line-height: 1.5; }
  @keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .loading-spinner { animation: spin 1s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`;

// =================================================================
// 🚀 逻辑代码
// =================================================================

// 模拟数据（当连不上 Firebase 时使用）
const MOCK_DATA = [
  { id: '1', name: '娇娇特制红烧肉', category: '硬菜', price: '洗碗券x1', description: '肥而不腻，入口即化，包含满满的爱意。', icon: '🍖' },
  { id: '2', name: '爱心番茄炒蛋', category: '家常', price: '夸夸x3', description: '酸酸甜甜，这就是家的味道。', icon: '🍅' },
  { id: '3', name: '清炒时蔬', category: '素食', price: '听话券x1', description: '健康美味，要多吃蔬菜哦。', icon: '🥦' },
];

export default function App() {
  const [hasError, setHasError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [useMock, setUseMock] = useState(false);
  
  const [user, setUser] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 购物车 & UI 状态
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState("全部");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [finalOrderText, setFinalOrderText] = useState("");
  
  // 大厨模式状态
  const [isChefMode, setIsChefMode] = useState(false);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdInput, setPwdInput] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [currentDish, setCurrentDish] = useState(null);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const fileInputRef = useRef(null);

  // 初始化 Firebase
  useEffect(() => {
    // 检查配置是否填了
    if (firebaseConfig.apiKey.includes("AIzaSy...")) {
      setHasError(true);
      setErrorMsg("请在代码第 20 行左右填入你的 Firebase 配置信息。\n\n(去 Firebase 控制台 -> 项目设置 -> 复制那个 const firebaseConfig = {...})");
      setLoading(false);
      return;
    }

    const initApp = async () => {
      try {
        const app = initializeApp(firebaseConfig);
        const auth = getAuth(app);
        const db = getFirestore(app);
        
        await signInAnonymously(auth);
        
        // 监听数据
        const q = query(collection(db, 'menu_items')); // 简化路径
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setMenuItems(items);
          setLoading(false);
        }, (err) => {
          console.error(err);
          setHasError(true);
          if (err.code === 'permission-denied') {
            setErrorMsg("权限不足！\n请去 Firebase 控制台 -> Firestore Database -> Rules (规则) -> 修改为 allow read, write: if true;");
          } else {
            setErrorMsg(`连接失败: ${err.message}`);
          }
          setLoading(false);
        });

        return () => unsubscribe();
      } catch (e) {
        console.error(e);
        setHasError(true);
        // 这里添加了专门针对 auth/configuration-not-found 错误的友好提示
        if (e.code === 'auth/configuration-not-found' || e.message.includes('auth/configuration-not-found')) {
           setErrorMsg("🔥 身份验证未开启！\n请去 Firebase 控制台 -> Build -> Authentication -> Sign-in method -> 开启 Anonymous (匿名) 登录。");
        } else {
           setErrorMsg(`初始化错误: ${e.message}`);
        }
        setLoading(false);
      }
    };

    if (!useMock) initApp();
  }, [useMock]);

  // 使用模拟数据模式
  const enableMockMode = () => {
    setUseMock(true);
    setMenuItems(MOCK_DATA);
    setHasError(false);
  };

  // 核心功能函数
  const addToCart = (item) => {
    setCart(prev => {
      const exist = prev.find(i => i.id === item.id);
      return exist 
        ? prev.map(i => i.id === item.id ? { ...i, count: i.count + 1 } : i)
        : [...prev, { ...item, count: 1 }];
    });
  };

  const totalCount = cart.reduce((sum, i) => sum + i.count, 0);

  const generateOrder = () => {
    const text = `📅 日期: ${new Date().toLocaleDateString()}\n👩‍🍳 呼叫娇娇大厨！\n\n想吃：\n` + 
      cart.map(i => `▫️ ${i.name} x${i.count}`).join('\n') +
      `\n\n💰 支付方式：\n` +
      [...new Set(cart.map(i => i.price))].map(p => `▪️ ${p}`).join('\n') +
      `\n\n期待投喂！爱你哟 ❤️`;
    setFinalOrderText(text);
    setShowOrderModal(true);
    setIsCartOpen(false);
  };

  // 渲染
  return (
    <div className="app-container">
      <style>{styles}</style> {/* 注入样式 */}

      {/* 头部 */}
      <header className="header">
        <div className="title-area">
          <h1>{isChefMode ? <ChefHat size={20}/> : <Utensils size={20}/>} 娇娇的小厨房</h1>
          <p>{isChefMode ? '大厨模式: 管理菜单' : '今天想吃什么？'}</p>
        </div>
        <div style={{display:'flex', gap: 10}}>
          <button className="icon-btn" onClick={() => isChefMode ? setIsChefMode(false) : setShowPwdModal(true)}>
            {isChefMode ? '退出' : '⚙️'}
          </button>
          {isChefMode && (
             <button className="icon-btn primary" onClick={() => { setCurrentDish(null); setFormName(''); setFormDesc(''); setIsEditing(true); }}>
               <Plus size={20}/>
             </button>
          )}
        </div>
      </header>

      {/* 错误提示/Loading */}
      {hasError ? (
        <div className="error-box">
          <h3>🚧 连接遇到问题</h3>
          <p style={{whiteSpace: 'pre-wrap'}}>{errorMsg}</p>
          <button className="btn btn-secondary" onClick={enableMockMode} style={{marginTop: 10}}>
            跳过连接，使用演示模式 &rarr;
          </button>
        </div>
      ) : loading ? (
        <div style={{textAlign:'center', padding: 50, color: '#f43f5e'}}>
          <Loader2 className="loading-spinner" size={40} />
          <p>正在连接娇娇的云端厨房...</p>
        </div>
      ) : (
        <>
          {/* 分类 */}
          <div className="category-scroll">
            {["全部", "硬菜", "家常", "素食", "汤品", "甜点", "夜宵"].map(cat => (
              <button 
                key={cat} 
                className={`cat-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* 菜品列表 */}
          <div className="menu-grid">
            {menuItems
              .filter(i => activeCategory === '全部' || i.category === activeCategory)
              .map(item => (
              <div key={item.id} className="dish-card">
                <div className="dish-img">
                  {item.image ? <img src={item.image} alt={item.name}/> : item.icon}
                </div>
                <div className="dish-info">
                  <div>
                    <h3 className="dish-name">{item.name}</h3>
                    <p className="dish-desc">{item.description}</p>
                  </div>
                  <div className="dish-footer">
                    <span className="price-tag">{item.price}</span>
                    {isChefMode ? (
                      <span style={{fontSize: 12, color: '#999'}}>仅展示</span>
                    ) : (
                      <button className="add-btn" onClick={() => addToCart(item)}>+</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {menuItems.length === 0 && <p style={{textAlign:'center', color:'#999', marginTop: 40}}>还没有菜谱哦，快去添加吧！</p>}
          </div>

          {/* 购物车悬浮条 */}
          {!isChefMode && totalCount > 0 && !isCartOpen && (
            <div className="float-cart" onClick={() => setIsCartOpen(true)}>
              <div style={{display:'flex', alignItems:'center', gap: 10}}>
                <div style={{background:'#f43f5e', borderRadius:'50%', width:24, height:24, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12}}>{totalCount}</div>
                <span>去结算</span>
              </div>
              <span style={{opacity: 0.8, fontSize: 12}}>支付: 爱意 ❤️</span>
            </div>
          )}
        </>
      )}

      {/* 弹窗：购物车 */}
      {isCartOpen && (
        <div className="modal-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 style={{margin:'0 0 20px'}}>🛒 今日点单</h2>
            {cart.map(item => (
              <div key={item.id} style={{display:'flex', justifyContent:'space-between', marginBottom: 15}}>
                <span>{item.name}</span>
                <span style={{color: '#f43f5e'}}>x {item.count}</span>
              </div>
            ))}
            <button className="btn btn-primary" onClick={generateOrder}>提交给娇娇</button>
          </div>
        </div>
      )}

      {/* 弹窗：订单结果 */}
      {showOrderModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 style={{textAlign:'center'}}>✅ 订单生成啦</h2>
            <div style={{background:'#f8fafc', padding: 15, borderRadius: 12, fontSize: 14, whiteSpace: 'pre-wrap', margin: '20px 0'}}>
              {finalOrderText}
            </div>
            <button className="btn btn-primary" onClick={() => {
              navigator.clipboard.writeText(finalOrderText);
              alert("已复制！快去发给娇娇~");
            }}>复制内容</button>
            <button className="btn btn-secondary" style={{marginTop: 10}} onClick={() => setShowOrderModal(false)}>关闭</button>
          </div>
        </div>
      )}

      {/* 弹窗：大厨验证 */}
      {showPwdModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>🔐 大厨身份验证</h3>
            <input 
              type="password" 
              className="input-field" 
              placeholder="请输入厨房暗号 (love)" 
              value={pwdInput}
              onChange={e => setPwdInput(e.target.value)}
            />
            <button className="btn btn-primary" onClick={() => {
              if(pwdInput === 'love') { setIsChefMode(true); setShowPwdModal(false); }
              else alert('暗号错误！');
            }}>确认</button>
            <button className="btn btn-secondary" style={{marginTop: 10}} onClick={() => setShowPwdModal(false)}>取消</button>
          </div>
        </div>
      )}

      {/* 弹窗：添加/编辑菜品 (仅UI展示，逻辑同前) */}
      {isEditing && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{currentDish ? '修改菜品' : '✨ 添加新菜'}</h3>
            {/* 简化版表单，实际使用中需要连接 Firebase 写入 */}
            <p style={{color:'#666', fontSize:14}}>如果你点击了“演示模式”，这里的数据不会保存哦。</p>
            <input className="input-field" placeholder="菜名" value={formName} onChange={e=>setFormName(e.target.value)}/>
            <input className="input-field" placeholder="描述" value={formDesc} onChange={e=>setFormDesc(e.target.value)}/>
            <button className="btn btn-primary" onClick={async () => {
               if(useMock) {
                 const newDish = { id: Date.now().toString(), name: formName, description: formDesc, price: '测试价格', category: '硬菜', icon: '🥘' };
                 setMenuItems([newDish, ...menuItems]);
                 setIsEditing(false);
               } else {
                 // 真实的 Firebase 写入逻辑（简化版）
                 const db = getFirestore();
                 await addDoc(collection(db, 'menu_items'), {
                   name: formName, description: formDesc, price: '洗碗券x1', category: '硬菜', icon: '🥘', createdAt: serverTimestamp()
                 });
                 setIsEditing(false);
               }
            }}>保存</button>
            <button className="btn btn-secondary" style={{marginTop: 10}} onClick={() => setIsEditing(false)}>取消</button>
          </div>
        </div>
      )}
    </div>
  );
}