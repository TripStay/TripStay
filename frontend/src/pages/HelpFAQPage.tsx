import React, { useMemo, useState } from 'react';
import { Search, ChevronDown, Headphones, X } from 'lucide-react';
import { INITIAL_FAQS } from '../data/mockData';
import { useApp } from '../context/AppContext';

export const HelpFAQPage: React.FC = () => {
  const { showToast } = useApp();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string>(INITIAL_FAQS[0].id);
  const [supportOpen, setSupportOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INITIAL_FAQS;
    return INITIAL_FAQS.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      showToast('Lengkapi subjek dan pesan bantuan.', 'error');
      return;
    }
    setSupportOpen(false);
    setSubject('');
    setMessage('');
    showToast('Pesan diterima! Tim dukungan Trip&Stay akan membalas dalam beberapa menit.');
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-24 md:pb-16 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C22D15]">
            PUSAT DUKUNGAN 24/7
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161616] mt-1">
            Bantuan &amp; FAQ
          </h1>
        </div>

        <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl border border-[#E5E4DE] bg-white focus-within:border-[#161616]">
          <Search className="w-4 h-4 text-[#D9381E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari pertanyaan..."
            className="w-full bg-transparent text-sm text-[#161616] placeholder:text-[#737373]"
          />
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold text-[#161616]">
            Pertanyaan yang sering diajukan
          </h2>
          {filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white border border-[#E5E4DE] rounded-2xl overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : faq.id)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-display text-base sm:text-lg font-bold text-[#161616]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#525252] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#D9381E]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-[#525252] leading-relaxed border-t border-[#E5E4DE]/60 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          className="w-full py-4 rounded-2xl bg-[#161616] hover:bg-[#2c2c2c] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
        >
          <Headphones className="w-4 h-4 text-[#F5D45F]" />
          Hubungi Customer Support
        </button>
      </div>

      {supportOpen && (
        <div className="fixed inset-0 z-50 bg-[#161616]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSupportSubmit}
            className="bg-white rounded-3xl border border-[#E5E4DE] max-w-md w-full p-6 space-y-4 shadow-editorial-hover"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Hubungi Customer Support</h3>
              <button type="button" onClick={() => setSupportOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Subjek Bantuan</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Contoh: Perubahan tanggal check-in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Detail Pertanyaan</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Jelaskan kendala atau pertanyaan kamu..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#D9381E] hover:bg-[#B82C16] text-white text-sm font-semibold transition-colors"
            >
              Kirim Pesan
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
