
import React, { useState } from 'react';
import { 
  Upload, 
  Palette, 
  Layout, 
  ShoppingBag, 
  ChevronRight, 
  Loader2, 
  Download,
  CheckCircle2,
  RefreshCcw,
  Sparkles,
  ChevronLeft
} from 'lucide-react';
import { Step, ProductType, GeneratedArt, ArtStyle, StyleOption } from './types';
import { generatePetArt, generateProductMockup } from './geminiService';

const STYLE_OPTIONS: StyleOption[] = [
  { id: 'oil-painting', name: '古典油画', description: '厚重质感，致敬经典', previewUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=300&h=300&auto=format&fit=crop' },
  { id: 'watercolor', name: '清透水彩', description: '灵动通透，文艺清新', previewUrl: 'https://images.unsplash.com/photo-1541450805268-4822a3a774ca?q=80&w=300&h=300&auto=format&fit=crop' },
  { id: 'anime', name: '治愈动漫', description: '梦幻色彩，温馨可爱', previewUrl: 'https://images.unsplash.com/photo-1578632281267-33a39e7619a9?q=80&w=300&h=300&auto=format&fit=crop' },
  { id: 'impressionist', name: '印象派', description: '光影流转，写意自然', previewUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=300&h=300&auto=format&fit=crop' },
  { id: 'cyberpunk', name: '赛博霓虹', description: '未来科技，炫彩夺目', previewUrl: 'https://images.unsplash.com/photo-1605142859862-978be7eba909?q=80&w=300&h=300&auto=format&fit=crop' },
];

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>(Step.UPLOAD);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<ArtStyle>('oil-painting');
  const [generatedArt, setGeneratedArt] = useState<GeneratedArt | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductType | null>(null);
  const [mockupUrl, setMockupUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setCurrentStep(Step.SELECT_STYLE);
      };
      reader.readAsDataURL(file);
    }
  };

  const startGeneration = async () => {
    if (!sourceImage) return;
    setIsLoading(true);
    setLoadingText("正在捕捉毛孩子的灵魂...");
    try {
      const portrait = await generatePetArt(sourceImage, 'portrait', selectedStyle);
      setLoadingText("正在适配精美壁纸...");
      const wallpaper = await generatePetArt(sourceImage, 'wallpaper', selectedStyle);
      setGeneratedArt({ portraitUrl: portrait, wallpaperUrl: wallpaper, style: selectedStyle });
      setCurrentStep(Step.GENERATE_ART);
    } catch (error) {
      console.error(error);
      alert("生成失败，请重试。");
    } finally {
      setIsLoading(false);
    }
  };

  const createMockup = async (product: ProductType) => {
    if (!generatedArt) return;
    setSelectedProduct(product);
    setIsLoading(true);
    setLoadingText(`正在将艺术注入实物...`);
    try {
      const result = await generateProductMockup(generatedArt.portraitUrl, product);
      setMockupUrl(result);
      setCurrentStep(Step.MOCKUP_RESULT);
    } catch (error) {
      console.error(error);
      alert("效果图生成失败。");
    } finally {
      setIsLoading(false);
    }
  };

  const renderHeader = () => (
    <header className="fixed top-0 left-0 right-0 z-50 glass px-6 py-4 flex items-center justify-between border-b border-stone-200">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-amber-600 rounded-full flex items-center justify-center text-white shadow-lg">
          <Sparkles size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-stone-800 serif">PawStudio AI</h1>
          <p className="text-[10px] uppercase tracking-widest text-stone-500 font-semibold">Pet Customization Service</p>
        </div>
      </div>
      <div className="hidden lg:flex items-center gap-6">
        {[
          { id: Step.UPLOAD, label: '上传' },
          { id: Step.SELECT_STYLE, label: '风格' },
          { id: Step.GENERATE_ART, label: '艺术化' },
          { id: Step.POSTER_PREVIEW, label: '海报' },
          { id: Step.SELECT_PRODUCT, label: '定制' }
        ].map((s, idx) => (
          <div key={s.id} className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
              currentStep === s.id ? 'bg-amber-600 text-white' : 'bg-stone-200 text-stone-500'
            }`}>
              {idx + 1}
            </span>
            <span className={`text-xs ${currentStep === s.id ? 'text-stone-800 font-bold' : 'text-stone-400'}`}>
              {s.label}
            </span>
            {idx < 4 && <ChevronRight size={12} className="text-stone-300" />}
          </div>
        ))}
      </div>
    </header>
  );

  return (
    <div className="min-h-screen flex flex-col pt-24 pb-12 px-4">
      {renderHeader()}

      <main className="flex-1 max-w-5xl mx-auto w-full">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-amber-100 border-t-amber-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 size={32} className="text-amber-600 animate-pulse" />
              </div>
            </div>
            <h3 className="mt-8 text-xl font-medium text-stone-700 serif">{loadingText}</h3>
            <p className="mt-2 text-stone-400 text-sm">AI 艺术大师正在全力创作中...</p>
          </div>
        ) : (
          <>
            {currentStep === Step.UPLOAD && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto">
                <div className="text-center mb-12">
                  <h2 className="text-4xl font-bold text-stone-800 serif mb-4">定制毛孩子的专属艺术</h2>
                  <p className="text-stone-500 leading-relaxed text-lg">
                    一张生活照，开启一份跨越次元的惊喜。
                  </p>
                </div>

                <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-stone-100 p-10 flex flex-col items-center justify-center min-h-[400px]">
                  <label className="group w-full h-full flex flex-col items-center justify-center cursor-pointer border-4 border-dashed border-stone-100 rounded-[32px] hover:border-amber-400 hover:bg-amber-50/50 transition-all duration-500 py-12">
                    <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform group-hover:bg-amber-100 shadow-sm">
                      <Upload className="text-stone-400 group-hover:text-amber-600" size={32} />
                    </div>
                    <span className="text-stone-600 text-xl font-semibold">点击上传宠物照片</span>
                    <span className="text-stone-400 text-sm mt-3 px-8 text-center">清晰的正面照会让生成效果更加惊艳哦</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                </div>
              </div>
            )}

            {currentStep === Step.SELECT_STYLE && sourceImage && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="flex items-center gap-4 mb-8">
                  <button onClick={() => setCurrentStep(Step.UPLOAD)} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                    <ChevronLeft size={24} className="text-stone-600" />
                  </button>
                  <h2 className="text-3xl font-bold text-stone-800 serif">选择心仪的艺术风格</h2>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
                  {STYLE_OPTIONS.map((style) => (
                    <div 
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`group cursor-pointer rounded-2xl p-3 transition-all duration-300 border-2 ${
                        selectedStyle === style.id ? 'bg-white border-amber-500 shadow-xl -translate-y-2' : 'bg-stone-50 border-transparent hover:border-stone-200'
                      }`}
                    >
                      <div className="aspect-square rounded-xl overflow-hidden mb-3">
                        <img src={style.previewUrl} alt={style.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      </div>
                      <h4 className={`font-bold text-sm mb-1 ${selectedStyle === style.id ? 'text-amber-600' : 'text-stone-700'}`}>{style.name}</h4>
                      <p className="text-[10px] text-stone-400 leading-tight">{style.description}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col items-center">
                  <div className="mb-8 p-4 bg-white rounded-2xl shadow-sm border border-stone-100 flex items-center gap-4">
                    <img src={sourceImage} alt="Selected" className="w-16 h-16 rounded-lg object-cover" />
                    <p className="text-sm text-stone-500">已选择照片，即将应用于 <span className="text-amber-600 font-bold">{STYLE_OPTIONS.find(s => s.id === selectedStyle)?.name}</span> 风格</p>
                  </div>
                  <button 
                    onClick={startGeneration}
                    className="group flex items-center gap-3 px-12 py-4 rounded-full bg-stone-900 text-white text-lg font-bold hover:bg-stone-800 transition-all shadow-xl shadow-stone-200"
                  >
                    确定并开始生成
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            )}

            {currentStep === Step.GENERATE_ART && generatedArt && (
              <div className="animate-in zoom-in-95 duration-500">
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-stone-800 serif mb-2">生成完毕：{STYLE_OPTIONS.find(s => s.id === generatedArt.style)?.name}</h2>
                  <p className="text-stone-500">已为您生成专属头像与适配壁纸</p>
                </div>

                <div className="grid md:grid-cols-2 gap-10 items-start">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center px-2">
                      <p className="text-xs font-black text-amber-800 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full">定制肖像</p>
                      <button className="text-stone-400 hover:text-stone-600 transition-colors"><Download size={18} /></button>
                    </div>
                    <div className="bg-white p-2 rounded-3xl shadow-xl border border-stone-100 aspect-square overflow-hidden group">
                      <img src={generatedArt.portraitUrl} alt="Portrait" className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-1000" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center px-2">
                      <p className="text-xs font-black text-amber-800 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full">手机壁纸</p>
                      <button className="text-stone-400 hover:text-stone-600 transition-colors"><Download size={18} /></button>
                    </div>
                    <div className="bg-white p-3 rounded-[48px] shadow-2xl border-8 border-stone-900 aspect-[9/16] max-w-[280px] mx-auto overflow-hidden relative group">
                      <img src={generatedArt.wallpaperUrl} alt="Wallpaper" className="w-full h-full object-cover rounded-[36px] group-hover:scale-105 transition-transform duration-1000" />
                    </div>
                  </div>
                </div>

                <div className="mt-12 flex justify-center gap-6">
                  <button 
                    onClick={() => setCurrentStep(Step.SELECT_STYLE)}
                    className="flex items-center gap-2 px-8 py-3 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-100 transition-all font-medium"
                  >
                    <RefreshCcw size={18} />
                    换个风格
                  </button>
                  <button 
                    onClick={() => setCurrentStep(Step.POSTER_PREVIEW)}
                    className="flex items-center gap-2 px-10 py-3 rounded-full bg-amber-600 text-white font-bold hover:bg-amber-700 shadow-xl shadow-amber-100 transition-all transform hover:-translate-y-1"
                  >
                    <Layout size={18} />
                    查看时尚刊物
                  </button>
                </div>
              </div>
            )}

            {currentStep === Step.POSTER_PREVIEW && generatedArt && (
              <div className="animate-in slide-in-from-right-8 duration-500">
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-stone-800 serif mb-2">PAW-GUE 时尚特刊</h2>
                  <p className="text-stone-500">为您定制的杂志封面展示</p>
                </div>

                <div className="max-w-4xl mx-auto bg-stone-950 p-6 md:p-12 rounded-[60px] shadow-2xl relative overflow-hidden group">
                  <div className="bg-white aspect-[3/4] relative overflow-hidden rounded-2xl flex flex-col md:flex-row shadow-inner">
                    <div className="flex-1 relative overflow-hidden border-b md:border-b-0 md:border-r border-stone-100">
                       <img src={generatedArt.portraitUrl} alt="Main" className="absolute inset-0 w-full h-full object-cover grayscale-[10%] group-hover:scale-110 transition-transform duration-[2000ms]" />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                       <h1 className="absolute top-8 left-1/2 -translate-x-1/2 text-white text-7xl md:text-9xl font-black tracking-tighter opacity-90 italic select-none">PAW-GUE</h1>
                       
                       <div className="absolute bottom-10 left-10 text-white max-w-[70%]">
                         <div className="h-1 w-16 bg-amber-500 mb-6 rounded-full"></div>
                         <h3 className="text-4xl font-bold leading-tight mb-3 serif drop-shadow-lg">灵魂的笔触</h3>
                         <p className="text-sm opacity-90 uppercase tracking-[0.2em] font-light">The New Era of Pet Art / {new Date().getFullYear()} Special</p>
                       </div>
                    </div>
                    
                    <div className="w-full md:w-1/3 flex flex-col p-6 bg-stone-50/50 backdrop-blur-sm">
                       <div className="flex-1 flex flex-col gap-6">
                         <div className="border-b border-stone-200 pb-4">
                           <p className="text-[10px] font-black uppercase text-amber-600 mb-2 tracking-widest">Selected Style</p>
                           <p className="text-sm font-bold leading-snug text-stone-800">{STYLE_OPTIONS.find(s => s.id === generatedArt.style)?.name}</p>
                           <p className="text-[10px] text-stone-400 mt-1 uppercase">Limited Edition No. {Math.floor(Math.random()*1000)}</p>
                         </div>
                         <div>
                           <p className="text-[10px] font-black uppercase text-stone-400 mb-3 tracking-widest">Art Archive</p>
                           <div className="space-y-4">
                             <div className="group/item">
                               <img src={generatedArt.portraitUrl} className="w-full aspect-square object-cover rounded-lg mb-2 shadow-sm grayscale-[30%] group-hover/item:grayscale-0 transition-all" alt="" />
                               <p className="text-[9px] font-bold text-stone-500">Fine Art Portrait</p>
                             </div>
                             <div className="group/item">
                               <img src={generatedArt.wallpaperUrl} className="w-full aspect-[2/3] object-cover rounded-lg mb-2 shadow-sm grayscale-[30%] group-hover/item:grayscale-0 transition-all" alt="" />
                               <p className="text-[9px] font-bold text-stone-500">Minimalist Wallpaper</p>
                             </div>
                           </div>
                         </div>
                       </div>
                       <div className="pt-6 border-t border-stone-200">
                         <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                              <span className="text-[9px] font-bold text-stone-400 uppercase tracking-tighter">Certified by</span>
                              <span className="text-[11px] font-black text-stone-800">PAWSTUDIO AI</span>
                            </div>
                            <div className="w-10 h-10 bg-stone-900 rounded-full flex items-center justify-center text-white shadow-lg rotate-12 group-hover:rotate-0 transition-transform">
                               <Sparkles size={16} />
                            </div>
                         </div>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="mt-12 flex justify-center gap-6">
                  <button className="flex items-center gap-2 px-8 py-3 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-100 transition-all font-medium">
                    <Download size={18} />
                    保存杂志页面
                  </button>
                  <button 
                    onClick={() => setCurrentStep(Step.SELECT_PRODUCT)}
                    className="flex items-center gap-2 px-12 py-3 rounded-full bg-stone-900 text-white font-bold hover:bg-stone-800 shadow-2xl transition-all transform hover:-translate-y-1"
                  >
                    <ShoppingBag size={18} />
                    挑选实物周边
                  </button>
                </div>
              </div>
            )}

            {currentStep === Step.SELECT_PRODUCT && (
              <div className="animate-in fade-in duration-500">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold text-stone-800 serif mb-2">匠心定制实物</h2>
                  <p className="text-stone-500">赋予日常生活一份艺术温度</p>
                </div>

                <div className="grid sm:grid-cols-3 gap-8">
                  {[
                    { id: 'bowl', name: '精选陶瓷食盆', img: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=400&h=400&auto=format&fit=crop', price: '128' },
                    { id: 'water_bowl', name: '艺术恒温水瓶', img: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=400&h=400&auto=format&fit=crop', price: '148' },
                    { id: 'mat', name: '高级防滑餐垫', img: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?q=80&w=400&h=400&auto=format&fit=crop', price: '68' }
                  ].map((product) => (
                    <div 
                      key={product.id}
                      onClick={() => createMockup(product.id as ProductType)}
                      className="group cursor-pointer bg-white rounded-[32px] p-5 border border-stone-100 shadow-sm hover:shadow-2xl hover:border-amber-200 transition-all transform hover:-translate-y-3"
                    >
                      <div className="aspect-square rounded-2xl overflow-hidden mb-5 relative">
                        <img src={product.img} alt={product.name} className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                          <div className="bg-white/90 backdrop-blur-sm px-6 py-2 rounded-full font-bold text-stone-800 shadow-xl scale-90 group-hover:scale-100 transition-transform">
                             即刻预览
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between items-end">
                        <div>
                          <h4 className="font-bold text-stone-800 text-lg">{product.name}</h4>
                          <p className="text-stone-400 text-xs mt-1">手工印刷 · 环保耐用</p>
                        </div>
                        <div className="text-right">
                          <span className="text-amber-600 font-black text-xl italic">¥{product.price}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-12 text-center">
                   <button 
                     onClick={() => setCurrentStep(Step.POSTER_PREVIEW)}
                     className="text-stone-400 hover:text-stone-800 flex items-center gap-2 mx-auto transition-colors"
                   >
                     <ChevronLeft size={16} />
                     返回预览
                   </button>
                </div>
              </div>
            )}

            {currentStep === Step.MOCKUP_RESULT && mockupUrl && (
              <div className="animate-in zoom-in-95 duration-500">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-5 py-2 rounded-full mb-6 border border-green-100">
                    <CheckCircle2 size={18} />
                    <span className="font-bold text-sm tracking-wide">专属效果预览就绪</span>
                  </div>
                  <h2 className="text-4xl font-bold text-stone-800 serif mb-3">您的私人订制杰作</h2>
                  <p className="text-stone-500 text-lg">将这份爱，永久珍藏</p>
                </div>

                <div className="max-w-4xl mx-auto bg-stone-50 p-6 md:p-10 rounded-[60px] shadow-2xl border border-white relative">
                  <div className="absolute -top-4 -right-4 bg-amber-600 text-white w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-xl rotate-12 font-black leading-tight">
                    <span className="text-[10px] uppercase">Official</span>
                    <span>1:1</span>
                  </div>
                  <div className="aspect-[4/3] rounded-[40px] overflow-hidden bg-white shadow-inner">
                    <img src={mockupUrl} alt="Final Mockup" className="w-full h-full object-cover" />
                  </div>
                </div>

                <div className="mt-16 flex flex-col items-center gap-8">
                  <div className="flex flex-col sm:flex-row gap-6 w-full max-w-lg">
                    <button 
                      onClick={() => setCurrentStep(Step.SELECT_PRODUCT)}
                      className="flex-1 flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-100 transition-all font-bold"
                    >
                      <RefreshCcw size={18} />
                      更换款式
                    </button>
                    <button 
                      className="flex-2 flex items-center justify-center gap-2 px-16 py-4 rounded-full bg-amber-600 text-white font-black text-lg hover:bg-amber-700 shadow-2xl shadow-amber-200 transition-all transform hover:scale-105 active:scale-95"
                    >
                      确认并下单
                    </button>
                  </div>
                  <div className="flex items-center gap-8 text-stone-400 text-xs">
                    <div className="flex items-center gap-1"><CheckCircle2 size={12} className="text-amber-500" /> 顺丰速运</div>
                    <div className="flex items-center gap-1"><CheckCircle2 size={12} className="text-amber-500" /> 艺术认证</div>
                    <div className="flex items-center gap-1"><CheckCircle2 size={12} className="text-amber-500" /> 环保材质</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="mt-24 border-t border-stone-200 pt-10 pb-6 max-w-5xl mx-auto w-full text-center">
        <div className="flex justify-center gap-12 mb-6">
           <div className="flex flex-col items-center">
             <span className="text-stone-800 font-bold text-xl serif">10,000+</span>
             <span className="text-stone-400 text-[10px] uppercase tracking-widest">Happy Pets</span>
           </div>
           <div className="flex flex-col items-center">
             <span className="text-stone-800 font-bold text-xl serif">50+</span>
             <span className="text-stone-400 text-[10px] uppercase tracking-widest">Art Styles</span>
           </div>
           <div className="flex flex-col items-center">
             <span className="text-stone-800 font-bold text-xl serif">24h</span>
             <span className="text-stone-400 text-[10px] uppercase tracking-widest">Production</span>
           </div>
        </div>
        <p className="text-stone-400 text-xs tracking-wider">© 2024 PawStudio AI Art. Powered by Gemini 2.5. 为爱宠定制艺术生活。</p>
      </footer>
    </div>
  );
};

export default App;
