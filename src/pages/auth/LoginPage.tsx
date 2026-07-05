import React from 'react';
import { ShieldCheck, ArrowRight, Wallet, ShoppingBag } from 'lucide-react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { Button, Card } from '../../components/ui';
import { Logo } from '../../components/Logo';

import { useLanguage } from '../../App';

const DESC_TEXTS = {
  en: {
    sacco_title: "Amarach Cooperative Union",
    sacco_desc: "Empowering Ethiopian communities with high-yield secured savings, fair micro-credit rates, and certified co-op asset development.",
    market_title: "Tripartite Digital Marketplace",
    market_desc: "Get instant collateral-free credit lines to purchase vehicles, electronics, furniture, or agricultural machinery directly from verified partner sellers."
  },
  am: {
    sacco_title: "የአማራጭ ህብረት ስራ ማህበር",
    sacco_desc: "ደህንነቱ የተጠበቀ ቁጠባን፣ ፍትሃዊ የብድር ወለድን እና ዘላቂ የህብረት ሀብትን በማቅረብ አባላትን በኢኮኖሚ እያሳደግን እንገኛለን።",
    market_title: "የሶስትዮሽ እቃ ብድር የገበያ ቦታ",
    market_desc: "በህብረቱ ለጸደቀ የእቃ ብድር ፈጣን አገልግሎት ያግኙ - ተሽከርካሪዎችን፣ የቤት እቃዎችን፣ እና የንግድ መስሪያ መሳሪያዎችን በቀጥታ ከአጋር አቅራቢዎች ይረከቡ።"
  },
  om: {
    sacco_title: "Gamtaa Hojii Waltoo Amarach",
    sacco_desc: "Qusannoo amansiisaa, liqii haqa qabeessaa fi qusannoo dhalata guddaa qabuun hawaasa Itoophiyaa jabeessaa jirra.",
    market_title: "Gabaa Bilisaa Liqii Meeshaalee",
    market_desc: "Meeshaalee daldalaa, meeshaalee mana keessaa fi konkolaattota liqii salphaan dhiyeessitoota keenya irraa fooniin argadhaa."
  }
};

export const LoginPage = () => {
  const { t, language } = useLanguage();
  const currentText = DESC_TEXTS[language as keyof typeof DESC_TEXTS] || DESC_TEXTS.en;

  const login = () => signInWithPopup(auth, new GoogleAuthProvider());

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="max-w-md w-full p-8 text-center space-y-6 shadow-2xl border border-slate-100 rounded-3xl relative overflow-hidden bg-white">
        {/* Aesthetic top color accent */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700" />
        
        <div className="flex justify-center pt-2">
          <Logo variant="full" className="scale-110" />
        </div>
        
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Amarach Mobile Gateway</h2>
          <p className="text-slate-500 font-medium text-xs tracking-wide">{t('login_slogan')}</p>
        </div>

        {/* Dynamic & Informative App Description Cards */}
        <div className="space-y-3.5 text-left pt-2">
          {/* Sacco Info */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-blue-50/50 border border-blue-100/50">
            <div className="p-2 bg-blue-600 text-white rounded-xl">
              <Wallet size={16} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-slate-900 font-extrabold text-xs tracking-tight">
                {currentText.sacco_title}
              </h4>
              <p className="text-slate-500 text-[11px] leading-relaxed font-semibold">
                {currentText.sacco_desc}
              </p>
            </div>
          </div>

          {/* Marketplace Info */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-indigo-50/40 border border-indigo-100/30">
            <div className="p-2 bg-indigo-600 text-white rounded-xl">
              <ShoppingBag size={16} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-slate-900 font-extrabold text-xs tracking-tight">
                {currentText.market_title}
              </h4>
              <p className="text-slate-500 text-[11px] leading-relaxed font-semibold">
                {currentText.market_desc}
              </p>
            </div>
          </div>
        </div>

        {/* Google Authentication Trigger */}
        <div className="pt-2">
          <Button onClick={login} className="w-full py-6 text-base font-extrabold gap-3 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-900/10 border-0 transition-all hover:scale-[1.01] active:scale-[0.99]">
            <img src="https://www.google.com/favicon.ico" alt="" className="w-5 h-5 bg-white rounded-full p-0.5" />
            {t('continue_with_google')}
            <ArrowRight size={16} className="ml-0.5" />
          </Button>
        </div>

        <div className="flex items-center gap-2 justify-center text-xs text-slate-400 font-semibold pt-1">
          <ShieldCheck size={15} className="text-emerald-500" />
          {t('secure_auth_desc')}
        </div>
      </Card>
    </div>
  );
};
