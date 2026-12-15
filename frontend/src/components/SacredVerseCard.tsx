import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface SiksastakamVerse {
  headerDevanagari: string;
  sanskrit: string;
  iast: string;
  meaning: string;
  reflection: string;
}

const SIKSASTAKAM_VERSES: SiksastakamVerse[] = [
  {
    headerDevanagari: 'श्रीशिक्षाष्टकम् • श्लोक १',
    sanskrit:
      'चेतोदर्पणमार्जनं भवमहादावाग्निनिर्वापणम् ।\nश्रेयःकैरवचन्द्रिकावितरणं विद्यावधूजीवनम् ॥\nआनन्दाम्बुधिवर्धनं प्रतिपदं पूर्णामृतास्वादनम् ।\nसर्वात्मस्नपनं परं विजयते श्रीकृष्णसङ्कीर्तनम् ॥',
    iast:
      'ceto-darpaṇa-mārjanaṁ bhava-mahā-dāvāgni-nirvāpaṇaṁ\nśreyaḥ-kairava-candrikā-vitaraṇaṁ vidyā-vadhū-jīvanam\nānandāmbudhi-vardhanaṁ prati-padaṁ pūrṇāmṛtāsvādanaṁ\nsarvātma-snapanaṁ paraṁ vijayate śrī-kṛṣṇa-saṅkīrtanam',
    meaning:
      'All glories to the congregational chanting of Sri Krishna’s Holy Names, which cleanses the mirror of the heart, extinguishes the forest fire of worldly distress, spreads moonlight upon all good fortune, and bathes the entire self in an expanding ocean of bliss.',
    reflection:
      'Pause for three mindful breaths of gratitude—clarity begins when the heart grows still.',
  },
  {
    headerDevanagari: 'श्रीशिक्षाष्टकम् • श्लोक २',
    sanskrit:
      'नाम्नामकारि बहुधा निजसर्वशक्तिः ।\nतत्रार्पिता नियमितः स्मरणे न कालः ॥\nएतादृशी तव कृपा भगवन्ममापि ।\nदुर्दैवमीदृशमिहाजनि नानुरागः ॥',
    iast:
      'nāmnām akāri bahudhā nija-sarva-śaktis\ntatrārpitā niyamitaḥ smaraṇe na kālaḥ\netādṛśī tava kṛpā bhagavan mamāpi\ndurdaivam īdṛśam ihājani nānurāgaḥ',
    meaning:
      'O Lord, You have invested Your full potencies in Your countless Holy Names and set no rigid rules of time or place for remembering them. Such is Your boundless mercy—yet my misfortune is that I still lack deep attachment.',
    reflection:
      'No hour or setting is too ordinary for remembrance; begin right where you stand.',
  },
  {
    headerDevanagari: 'श्रीशिक्षाष्टकम् • श्लोक ३',
    sanskrit:
      'तृणादपि सुनीचेन तरोरपि सहिष्णुना ।\nअमानिना मानदेन कीर्तनीयः सदा हरिः ॥',
    iast:
      'tṛṇād api sunīcena taror api sahiṣṇunā\namāninā mānadena kīrtanīyaḥ sadā hariḥ',
    meaning:
      'Humbler than a blade of grass, more tolerant than a tree, offering all respect to others without desiring any for oneself—in such a state one can chant the Holy Name always.',
    reflection:
      'Practice quiet strength today: listen with patience and honor every soul you meet.',
  },
  {
    headerDevanagari: 'श्रीशिक्षाष्टकम् • श्लोक ४',
    sanskrit:
      'न धनं न जनं न सुन्दरीं कवितां वा जगदीश कामये ।\nमम जन्मनि जन्मनीश्वरे भवताद्भक्तिरहैतुकी त्वयि ॥',
    iast:
      'na dhanaṁ na janaṁ na sundarīṁ kavitāṁ vā jagad-īśa kāmaye\nmama janmani janmanīśvare bhavatād bhaktir ahaitukī tvayi',
    meaning:
      'O Lord of the universe, I desire neither wealth, nor followers, nor worldly beauty, nor erudite poetry. My only prayer, birth after birth, is for unmotivated devotion unto You.',
    reflection:
      'Offer one small act of service today purely out of love, without seeking credit.',
  },
  {
    headerDevanagari: 'श्रीशिक्षाष्टकम् • श्लोक ५',
    sanskrit:
      'अयि नन्दतनुज किङ्करं पतितं मां विषमे भवाम्बुधौ ।\nकृपया तव पादपङ्कजस्थितधूलीसदृशं विचिन्तय ॥',
    iast:
      'ayi nanda-tanuja kiṅkaraṁ patitaṁ māṁ viṣame bhavāmbudhau\nkṛpayā tava pāda-paṅkaja-sthita-dhūlī-sadṛśaṁ vicintaya',
    meaning:
      'O son of Nanda, I am Your eternal servant, yet I have fallen into the turbulent ocean of worldly existence. By Your grace, please accept me as a speck of dust at Your lotus feet.',
    reflection:
      'When life feels turbulent, anchor yourself in humility and trust in higher grace.',
  },
  {
    headerDevanagari: 'श्रीशिक्षाष्टकम् • श्लोक ६',
    sanskrit:
      'नयनं गलदश्रुधारया वदनं गदगदरुद्धया गिरा ।\nपुलकैर्निचितं वपुः कदा तव नामग्रहणे भविष्यति ॥',
    iast:
      'nayanaṁ galad-aśru-dhārayā vadanaṁ gadgada-ruddhayā girā\npulakair nicitaṁ vapuḥ kadā tava nāma-grahaṇe bhaviṣyati',
    meaning:
      'O Lord, when will my eyes overflow with streams of tears, my voice falter with heartfelt emotion, and my being awaken in joy as I utter Your Sacred Name?',
    reflection:
      'Speak with sincerity today—authentic feeling transforms routine into living prayer.',
  },
  {
    headerDevanagari: 'श्रीशिक्षाष्टकम् • श्लोक ७',
    sanskrit:
      'युगायितं निमेषेण चक्षुषा प्रावृषायितम् ।\nशून्यायितं जगत्सर्वं गोविन्दविरहेण मे ॥',
    iast:
      'yugāyitaṁ nimeṣeṇa cakṣuṣā prāvṛṣāyitam\nśūnyāyitaṁ jagat sarvaṁ govinda-viraheṇa me',
    meaning:
      'O Govinda, in separation from You a single moment stretches like an age, tears fall like monsoon rains, and the entire world feels empty without Your presence.',
    reflection:
      'True longing purifies priorities; cherish the sacred relationships that nourish the soul.',
  },
  {
    headerDevanagari: 'श्रीशिक्षाष्टकम् • श्लोक ८',
    sanskrit:
      'आश्लिष्य वा पादरतां पिनष्टु माम् अदर्शनान्मर्महतां करोतु वा ।\nयथा तथा वा विदधातु लम्पटो मत्प्राणनाथस्तु स एव नापरः ॥',
    iast:
      'āśliṣya vā pāda-ratāṁ pinaṣṭu mām adarśanān marma-hatāṁ karotu vā\nyathā tathā vā vidadhātu lampaṭo mat-prāṇa-nāthas tu sa eva nāparaḥ',
    meaning:
      'Whether He embraces this devoted soul or tests my heart by remaining unseen, He may act as He wills—yet He alone, and no other, remains the unconditional Lord of my life.',
    reflection:
      'Steadfast devotion endures through both sunlit ease and quiet seasons of testing.',
  },
];

export const SacredVerseCard: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [scriptMode, setScriptMode] = useState<'devanagari' | 'iast'>('devanagari');
  const [fading, setFading] = useState(false);

  const cycleTo = React.useCallback((nextIdx: number) => {
    setFading(true);
    window.setTimeout(() => {
      setIndex(nextIdx);
      setFading(false);
    }, 200);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      cycleTo((index + 1) % SIKSASTAKAM_VERSES.length);
    }, 14_000);
    return () => window.clearInterval(timer);
  }, [index, cycleTo]);

  const verse = SIKSASTAKAM_VERSES[index];

  return (
    <aside
      className="lg:col-span-5 relative overflow-hidden rounded-lg bg-[#F5EFE6] border border-[#B88B3A]/35 border-t-2 border-t-[#B88B3A]/60 p-6 sm:p-8 flex flex-col justify-between"
      aria-live="polite"
    >
      <svg
        viewBox="0 0 160 160"
        className="absolute -top-6 -right-6 w-44 h-44 text-[#16264C] opacity-[0.04] pointer-events-none"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="80" cy="80" r="68" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="80" cy="80" r="46" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
        <path
          d="M80 18 C72 42 72 62 80 80 C88 62 88 42 80 18 Z M80 142 C72 118 72 98 80 80 C88 98 88 118 80 142 Z M18 80 C42 72 62 72 80 80 C62 88 42 88 18 80 Z M142 80 C118 72 98 72 80 80 C98 88 118 88 142 80 Z"
          fill="currentColor"
        />
      </svg>

      <div
        className={`relative z-10 transition-opacity duration-200 ${
          fading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className="text-xs tracking-wider text-[#B88B3A] font-semibold"
            style={{ fontFamily: "'Noto Serif Devanagari', Georgia, serif" }}
          >
            {verse.headerDevanagari}
          </p>

          <div className="flex items-center gap-2.5">
            <div
              className="inline-flex rounded border border-[#B88B3A]/35 bg-[#FDFBF7]/75 p-0.5 text-[11px]"
              role="group"
              aria-label="Script display mode"
            >
              <button
                type="button"
                onClick={() => setScriptMode('devanagari')}
                className={`px-2 py-0.5 rounded-sm font-medium transition-colors ${
                  scriptMode === 'devanagari'
                    ? 'bg-[#16264C] text-[#FDFBF7]'
                    : 'text-[#5E5852] hover:text-[#16264C]'
                }`}
              >
                देवनागरी
              </button>
              <button
                type="button"
                onClick={() => setScriptMode('iast')}
                className={`px-2 py-0.5 rounded-sm font-medium transition-colors ${
                  scriptMode === 'iast'
                    ? 'bg-[#16264C] text-[#FDFBF7]'
                    : 'text-[#5E5852] hover:text-[#16264C]'
                }`}
              >
                IAST
              </button>
            </div>

            <span className="text-[11px] font-mono text-[#5E5852]">
              {index + 1} / {SIKSASTAKAM_VERSES.length}
            </span>
          </div>
        </div>

        {scriptMode === 'devanagari' ? (
          <blockquote
            lang="sa"
            className="mt-4 text-base sm:text-lg text-[#16264C] font-medium leading-relaxed whitespace-pre-line"
            style={{ fontFamily: "'Noto Serif Devanagari', Georgia, serif" }}
          >
            {verse.sanskrit}
          </blockquote>
        ) : (
          <blockquote className="mt-4 font-serif-display italic text-lg sm:text-xl text-[#16264C] leading-relaxed whitespace-pre-line">
            {verse.iast}
          </blockquote>
        )}

        <p className="mt-4 text-xs sm:text-sm text-[#5E5852] leading-relaxed">
          {verse.meaning}
        </p>

        <div className="mt-4 rounded-md px-3.5 py-2.5 bg-[#FDFBF7]/70 border border-[#B88B3A]/20 flex items-start gap-2 text-xs text-[#2B2927]">
          <Sparkles className="w-3.5 h-3.5 text-[#D96B27] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#16264C]">Daily Reflection:</strong> {verse.reflection}
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-5 pt-3.5 border-t border-[#B88B3A]/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Select Siksastakam Verse">
          {SIKSASTAKAM_VERSES.map((v, i) => (
            <button
              key={v.headerDevanagari}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Verse ${i + 1}`}
              onClick={() => cycleTo(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-5 bg-[#B88B3A]' : 'w-1.5 bg-[#B88B3A]/30 hover:bg-[#B88B3A]/60'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              cycleTo((index - 1 + SIKSASTAKAM_VERSES.length) % SIKSASTAKAM_VERSES.length)
            }
            className="inline-flex items-center gap-0.5 min-h-[36px] text-xs font-semibold text-[#5E5852] hover:text-[#16264C] transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Prev
          </button>

          <button
            type="button"
            onClick={() => cycleTo((index + 1) % SIKSASTAKAM_VERSES.length)}
            className="inline-flex items-center gap-0.5 min-h-[36px] text-xs font-semibold text-[#16264C] hover:text-[#D96B27] transition-colors"
          >
            Next Verse
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
