'use client';

import React, { useState, useEffect, useRef, memo } from 'react';
import {
  Activity, Search, Brain, BarChart3,
  AlertCircle, Info, ArrowUpRight,
  RefreshCw, Layers, Target, Zap,
  MousePointer2, PenTool, ShieldAlert
} from 'lucide-react';

const INITIAL_STOCKS = [
  { symbol: 'PTPP', tvSymbol: 'IDX:PTPP', name: 'PT PP (Persero) Tbk.', price: 246 },
  { symbol: 'BBCA', tvSymbol: 'IDX:BBCA', name: 'PT Bank Central Asia Tbk.', price: 10450 },
];

const translations = {
  id: {
    searchPlaceholder: 'CARI EMITEN (BBCA, ISAT, DLL)...',
    priceLabel: 'Patokan Harga Terminal',
    priceHint: 'Input harga simulasi',
    indicatorLabel: 'Konteks Indikator',
    indicatorPlaceholder: 'INPUT KONTEKS (BULLISH, RSI...)',
    sentimentLabel: 'Sentimen AI',
    recommendationLabel: 'Rekomendasi AI',
    terminalTitle: 'Terminal Tradingview',
    planTitle: 'AI Trading Plan',
    planSubtitle: 'Emiten',
    entryLabel: 'Zona Entry',
    tpLabel: 'Target TP',
    slLabel: 'Stop Loss',
    loadingAi: 'MENGANALISA...',
    syncedAi: 'SINKRON',
    initialAiMsg: 'masukkan harga simulasi untuk memulai analisa.',
    disclaimerTitle: 'Peringatan Risiko',
    disclaimerBody: 'Investasi saham memiliki risiko tinggi. Analisa AI ini bersifat informatif dan bukan ajakan beli/jual. Data IDX pada chart mungkin delay 15 menit sesuai kebijakan TradingView.',
    copyright: 'Cuan From Anywhere © 2026 | AI PRO Analytics Aktif'
  },
  en: {
    searchPlaceholder: 'SEARCH TICKER (BBCA, ISAT, ETC)...',
    priceLabel: 'Terminal Price Benchmark',
    priceHint: 'Input simulation price',
    indicatorLabel: 'Indicator Context',
    indicatorPlaceholder: 'INPUT CONTEXT (BULLISH, RSI...)',
    sentimentLabel: 'AI Sentiment',
    recommendationLabel: 'AI Recommendation',
    terminalTitle: 'Tradingview Terminal',
    planTitle: 'AI Trading Plan',
    planSubtitle: 'Ticker',
    entryLabel: 'Entry Zone',
    tpLabel: 'Take Profit',
    slLabel: 'Stop Loss',
    loadingAi: 'ANALYZING...',
    syncedAi: 'SYNCED',
    initialAiMsg: 'enter simulation price to start analysis.',
    disclaimerTitle: 'Risk Disclaimer',
    disclaimerBody: 'Stock investment carries high risk. AI analysis is informative and not a buy/sell recommendation. IDX chart data may have a 15-minute delay per TradingView policy.',
    copyright: 'Cuan From Anywhere © 2026 | AI PRO Analytics Enabled'
  }
};

const determineRecommendation = (indicators, currentChange) => {
  const text = (indicators || '').toLowerCase();
  if (text.includes('sell') || text.includes('bearish') || text.includes('dead cross') || text.includes('overbought')) return 'REDUCE / SELL';
  if (text.includes('buy') || text.includes('bullish') || text.includes('golden cross') || text.includes('oversold')) return 'ACCUMULATE / BUY';
  if (text.includes('volume spike') || text.includes('breakout')) return 'VOL SPIKE';

  if (currentChange > 2.0) return 'STRONG BUY';
  if (currentChange > 0.5) return 'ACCUMULATE';
  if (currentChange < -2.0) return 'STRONG SELL';
  if (currentChange < -0.5) return 'REDUCE';
  return 'HOLD / NEUTRAL';
};

const getRecColor = (rec) => {
  const r = (rec || '').toUpperCase();
  if (r.includes('BUY') || r.includes('ACCUMULATE')) return 'from-green-600 to-emerald-800';
  if (r.includes('SELL') || r.includes('REDUCE')) return 'from-red-600 to-rose-800';
  if (r.includes('VOL') || r.includes('SPIKE')) return 'from-blue-600 to-indigo-800';
  return 'from-slate-600 to-slate-800';
};

const calculatePlan = (price, indicators) => {
  if (!price || price <= 0) return { price: 0, entry: [0, 0], tp: [0, 0], sl: 0, change: 0, recommendation: 'WAITING' };
  const change = Number((Math.random() * 4).toFixed(2)) * (Math.random() > 0.5 ? 1 : -1);
  return {
    price,
    entry: [Math.floor(price * 0.98), Math.floor(price * 1.01)],
    tp: [Math.floor(price * 1.10), Math.floor(price * 1.15)],
    sl: Math.floor(price * 0.94),
    change,
    recommendation: determineRecommendation(indicators, change)
  };
};

const TradingViewWidget = memo(({ symbol, lang }) => {
  const container = useRef(null);

  useEffect(() => {
    if (container.current) {
      container.current.innerHTML = '';
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
      script.type = 'text/javascript';
      script.async = true;
      script.innerHTML = JSON.stringify({
        autosize: true,
        symbol,
        interval: 'D',
        timezone: 'Asia/Jakarta',
        theme: 'dark',
        style: '1',
        locale: lang === 'id' ? 'id' : 'en',
        enable_publishing: false,
        allow_symbol_change: true,
        hide_side_toolbar: false,
        withdateranges: true,
        details: true,
        backgroundColor: 'rgba(10, 14, 23, 1)',
        gridColor: 'rgba(255, 255, 255, 0.05)',
        support_host: 'https://www.tradingview.com'
      });
      container.current.appendChild(script);
    }
  }, [symbol, lang]);

  return (
    <div className="h-full w-full flex flex-col">
      <div className="flex-1 min-h-[400px] md:min-h-[620px]" ref={container}></div>
      <div className="bg-[#0a0e17] px-4 py-2 border-t border-white/5 flex justify-between items-center">
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <Info className="w-3 h-3 text-blue-500" /> IDX Data Delay: 15 Min
        </span>
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest italic">
          Price Adjusted
        </span>
      </div>
    </div>
  );
});
TradingViewWidget.displayName = 'TradingViewWidget';

export default function Page() {
  const [lang, setLang] = useState('id');
  const t = translations[lang];
  const [selectedStock, setSelectedStock] = useState(INITIAL_STOCKS[0]);
  const [forecast, setForecast] = useState({
    price: 0,
    entry: [0, 0],
    tp: [0, 0],
    sl: 0,
    change: 0,
    recommendation: 'WAITING',
    indicators: ''
  });
  const [aiInsight, setAiInsight] = useState(t.initialAiMsg);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setAiInsight(t.initialAiMsg);
  }, [lang, t.initialAiMsg]);

  const fetchAIInsight = async (ticker, price, indicators) => {
    if (!ticker || price <= 0) return;
    setLoadingInsight(true);
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker, price, indicators, lang })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Gagal mengambil data AI.');
      setAiInsight(data?.text || (lang === 'id' ? 'Tidak ada respons AI.' : 'No AI response.'));
    } catch (err) {
      setAiInsight(lang === 'id' ? `AI error: ${err.message}` : `AI error: ${err.message}`);
    } finally {
      setLoadingInsight(false);
    }
  };

  useEffect(() => {
    if (forecast.price > 0) {
      const timer = setTimeout(() => fetchAIInsight(selectedStock.symbol, forecast.price, forecast.indicators), 700);
      return () => clearTimeout(timer);
    }
  }, [forecast.price, forecast.indicators, selectedStock.symbol, lang]);

  const handlePriceEdit = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    const newPrice = parseInt(val, 10) || 0;
    const plan = calculatePlan(newPrice, forecast.indicators);
    setForecast((prev) => ({ ...prev, ...plan }));
    if (!isSyncing) {
      setIsSyncing(true);
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const handleIndicatorEdit = (e) => {
    const val = e.target.value;
    const newRec = determineRecommendation(val, forecast.change);
    setForecast((prev) => ({ ...prev, indicators: val, recommendation: newRec }));
  };

  const triggerSearch = (e) => {
    if (e) e.preventDefault();
    if (searchQuery.trim() !== '') {
      const ticker = searchQuery.toUpperCase().replace(/[^A-Z0-9]/g, '');
      setSelectedStock({ symbol: ticker, tvSymbol: `IDX:${ticker}`, name: `Emiten ${ticker}`, price: 0 });
      setForecast({ price: 0, entry: [0, 0], tp: [0, 0], sl: 0, change: 0, recommendation: 'WAITING', indicators: '' });
      setSearchQuery('');
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-300 font-sans selection:bg-blue-500/20">
      <nav className="border-b border-white/5 bg-[#0a0e17] px-4 md:px-6 py-3 flex flex-col md:flex-row items-center justify-between sticky top-0 z-50 gap-4">
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-lg">
              <Activity className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-base md:text-lg text-white italic tracking-tight uppercase">
              Cuan <span className="text-blue-500">From Anywhere</span>
            </span>
          </div>
          <div className="flex bg-[#161e2e] rounded-lg p-1 border border-white/5">
            <button onClick={() => setLang('id')} className={`px-3 py-1 text-[10px] font-black rounded-md ${lang === 'id' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>ID</button>
            <button onClick={() => setLang('en')} className={`px-3 py-1 text-[10px] font-black rounded-md ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>EN</button>
          </div>
        </div>

        <div className="w-full md:flex-1 md:max-w-xl md:px-12">
          <form onSubmit={triggerSearch} className="relative group">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${isSyncing ? 'text-blue-500 animate-pulse' : 'text-slate-500'}`} />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              className="w-full bg-[#161e2e] border border-white/5 rounded-lg py-2.5 pl-11 pr-4 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 uppercase font-bold text-white placeholder:text-slate-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              enterKeyHint="search"
            />
          </form>
        </div>
      </nav>

      <main className="p-4 md:p-6 space-y-6 md:space-y-8 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          <div className="bg-[#121826] border border-white/5 rounded-2xl p-4 md:p-5 flex flex-col justify-between min-h-[112px] relative overflow-hidden shadow-xl">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-60">{t.priceLabel}</span>
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                inputMode="numeric"
                className={`bg-transparent border-none text-2xl md:text-3xl font-black text-white italic tracking-tighter w-full focus:outline-none ${isSyncing ? 'opacity-40' : 'opacity-100'}`}
                value={forecast.price === 0 ? '' : forecast.price.toLocaleString('id-ID')}
                onChange={handlePriceEdit}
                placeholder="0"
              />
              <button onClick={() => { setIsSyncing(true); setTimeout(() => setIsSyncing(false), 800); }} className="p-2 bg-[#1c2537] rounded-lg shrink-0">
                <RefreshCw className={`w-4 h-4 text-blue-500 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <div className="text-[8px] font-bold text-slate-500 uppercase mt-1">{t.priceHint}</div>
          </div>

          <div className="bg-[#121826] border border-white/5 rounded-2xl p-4 md:p-5 min-h-[112px] flex flex-col justify-between shadow-lg relative overflow-hidden">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-60 flex items-center gap-2">
              <Layers className="w-3 h-3 text-blue-500" /> {t.indicatorLabel}
            </span>
            <div className="mt-1">
              <input
                type="text"
                className="w-full bg-[#1c2537]/50 border border-white/5 rounded-lg px-3 py-2 text-[10px] md:text-[11px] font-black text-slate-400 focus:outline-none uppercase italic"
                value={forecast.indicators}
                onChange={handleIndicatorEdit}
                placeholder={t.indicatorPlaceholder}
              />
            </div>
          </div>

          <div className="bg-[#121826] border border-white/5 rounded-2xl p-4 md:p-5 flex items-center gap-4 min-h-[112px] select-none shadow-lg">
            <div className="w-10 h-10 bg-green-900/20 rounded-xl flex items-center justify-center border border-green-500/20 shadow-inner shrink-0">
              <Activity className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block opacity-60">{t.sentimentLabel}</span>
              <span className={`text-lg md:text-xl font-black tracking-tighter uppercase ${forecast.recommendation.includes('SELL') ? 'text-red-500' : 'text-green-500'}`}>
                {forecast.recommendation.includes('SELL') ? 'BEARISH' : forecast.recommendation === 'WAITING' ? 'WAITING' : 'BULLISH'}
              </span>
            </div>
          </div>

          <div className={`bg-gradient-to-br ${getRecColor(forecast.recommendation)} rounded-2xl p-4 md:p-5 flex flex-col justify-center items-center text-center shadow-2xl relative overflow-hidden min-h-[112px] transition-all duration-700`}>
            <Zap className="absolute -right-2 -bottom-2 w-16 h-16 md:w-20 md:h-20 text-white/10 rotate-12" />
            <span className="text-[10px] font-black text-white/60 uppercase tracking-widest z-10">{t.recommendationLabel}</span>
            <span className="text-xl md:text-2xl font-black text-white italic uppercase z-10">{forecast.recommendation}</span>
          </div>
        </div>

        <div className="bg-[#121826] border border-white/10 rounded-2xl md:rounded-[2.5rem] overflow-hidden shadow-2xl">
          <div className="bg-[#1c2537]/50 px-4 md:px-8 py-4 md:py-5 border-b border-white/5 flex items-center justify-between gap-2 select-none">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="bg-blue-600 p-2 rounded-xl">
                <BarChart3 className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
              <div>
                <h2 className="text-sm md:text-base font-black uppercase tracking-widest text-white italic">{t.terminalTitle}</h2>
                <p className="text-[9px] md:text-[10px] text-slate-500 font-bold uppercase tracking-wider">{t.planSubtitle}: {selectedStock.symbol}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col lg:flex-row min-h-[400px] md:min-h-[620px]">
            <div className="w-full lg:w-12 bg-[#0a0e17] border-b lg:border-b-0 lg:border-r border-white/5 flex flex-row lg:flex-col items-center justify-around lg:justify-start py-3 lg:py-8 text-slate-700">
              <MousePointer2 className="w-4 h-4 hover:text-blue-500 cursor-pointer" />
              <PenTool className="w-4 h-4 hover:text-blue-500 cursor-pointer" />
              <Activity className="w-4 h-4 hover:text-blue-500 cursor-pointer" />
              <Target className="w-4 h-4 hover:text-blue-500 cursor-pointer" />
            </div>
            <div className="flex-1 bg-[#0a0e17] relative overflow-hidden">
              <TradingViewWidget key={`${selectedStock.symbol}-${lang}`} symbol={selectedStock.tvSymbol} lang={lang} />
            </div>
            <div className="w-full lg:w-[320px] bg-[#0d121d] border-t lg:border-t-0 lg:border-l border-white/5 p-4 md:p-6 space-y-4 md:space-y-8 text-center lg:text-left">
              <div className="space-y-1">
                <h3 className="text-base md:text-lg font-black text-white tracking-widest italic uppercase">{selectedStock.symbol}</h3>
                <p className="text-[9px] md:text-[10px] text-slate-500 font-bold uppercase tracking-tighter leading-tight">{selectedStock.name}</p>
              </div>
              <div className="py-4 md:py-5 border-y border-white/5">
                <div className="flex items-baseline justify-center lg:justify-start gap-2">
                  <span className="text-3xl md:text-4xl font-black tracking-tighter italic text-white">
                    {(forecast.price || 0).toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs font-black text-slate-600 italic">IDR</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#121826] border border-white/5 rounded-2xl md:rounded-[2.5rem] p-6 md:p-10 shadow-2xl space-y-6 md:space-y-10 select-none relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="bg-blue-600/10 p-2 md:p-3 rounded-2xl border border-blue-500/20 shadow-inner">
                <Brain className="w-5 h-5 md:w-6 md:h-6 text-blue-500" />
              </div>
              <div>
                <h2 className="text-lg md:text-xl font-black uppercase tracking-widest text-white italic leading-tight">{t.planTitle} <span className="text-blue-500 font-bold not-italic text-xs md:text-sm">INSIGHT</span></h2>
                <p className="text-[11px] md:text-[12px] text-blue-400 font-black uppercase mt-1 italic">{t.planSubtitle}: {selectedStock.symbol}</p>
              </div>
            </div>
            <div className="px-4 py-1.5 bg-blue-600/10 border border-blue-500/30 rounded-full flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${loadingInsight ? 'bg-blue-500' : 'bg-green-500'}`}></div>
              <span className="text-[9px] md:text-[10px] font-black text-blue-500 uppercase">{loadingInsight ? t.loadingAi : t.syncedAi}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-[#1c2537]/40 p-4 md:p-6 rounded-2xl border border-white/5 flex flex-col gap-1 md:gap-2">
              <div className="flex items-center gap-2 text-blue-400">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]">{t.entryLabel}</span>
              </div>
              <span className="text-lg md:text-2xl font-black text-white italic">{(forecast.entry?.[0] || 0).toLocaleString('id-ID')} - {(forecast.entry?.[1] || 0).toLocaleString('id-ID')}</span>
            </div>
            <div className="bg-[#1c2537]/40 p-4 md:p-6 rounded-2xl border border-white/5 flex flex-col gap-1 md:gap-2">
              <div className="flex items-center gap-2 text-green-400">
                <Target className="w-3.5 h-3.5" />
                <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]">{t.tpLabel}</span>
              </div>
              <span className="text-lg md:text-2xl font-black text-white italic">{(forecast.tp?.[0] || 0).toLocaleString('id-ID')} - {(forecast.tp?.[1] || 0).toLocaleString('id-ID')}</span>
            </div>
            <div className="bg-[#1c2537]/40 p-4 md:p-6 rounded-2xl border border-white/5 flex flex-col gap-1 md:gap-2">
              <div className="flex items-center gap-2 text-red-500">
                <AlertCircle className="w-3.5 h-3.5" />
                <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]">{t.slLabel}</span>
              </div>
              <span className="text-lg md:text-2xl font-black text-white italic">{(forecast.sl || 0).toLocaleString('id-ID')}</span>
            </div>
          </div>

          

          <div className="bg-[#1c2537]/30 border border-white/5 p-4 md:p-6 rounded-2xl flex items-start gap-4">
            <ShieldAlert className="w-5 h-5 text-slate-500 mt-1 shrink-0" />
            <div className="space-y-1">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.disclaimerTitle}</h4>
              <p className="text-[9px] md:text-[10px] text-slate-500 leading-relaxed font-medium italic">{t.disclaimerBody}</p>
            </div>
        </div>

          <div className="pt-2 text-center opacity-30 select-none">
            <p className="text-[8px] md:text-[10px] font-black tracking-[0.3em] uppercase text-slate-500">{t.copyright}</p>
          </div>
        </div>
      </main>
      <div className="h-10"></div>
    </div>
  );
}
