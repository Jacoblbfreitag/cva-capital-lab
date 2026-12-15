import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Toggle } from '../components/Controls';
import { DefenceCard, InPlainWords, LessonFooter, LessonHeader, Note, Section, Takeaways } from '../components/Lesson';
import { choiceKindLabels, choices, defenceQuestions, flashcards, openItems, type ChoiceKind } from '../data/defence';
import { headline } from '../data/results';
import { lessons } from '../lessons';

const topicLabel = (t: string) => (t === 'general' ? 'General' : `M${lessons.find((l) => l.id === t)?.number ?? '?'}`);

export default function Defence() {
  const [kind, setKind] = useState<'all' | ChoiceKind>('all');
  const [topic, setTopic] = useState('all');
  const [level, setLevel] = useState<'all' | 'core' | 'hard'>('all');
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const qs = defenceQuestions.filter((x) => (topic === 'all' || x.topic === topic) && (level === 'all' || x.level === level));
  const shownChoices = choices.filter((c) => kind === 'all' || c.kind === kind);
  const topics = ['all', ...new Set(defenceQuestions.map((x) => x.topic))];

  return (
    <article>
      <LessonHeader id="defence" />

      <Section title="1. The answer in one minute">
        <InPlainWords>
          <p>
            <strong>Choice of approach.</strong> The Art. 382(4) exemptions narrow SA-CVA's disadvantage but do not reverse it, except at the top exempt share in
            the blanket case. BA-CVA stays cheaper hedged and unhedged at the assumed σ. In the selective case the exemptions remove{' '}
            {headline.euRatGapCutPctMatched.toFixed(0)} % of SA-CVA's disadvantage at a full matched hedge ({headline.baselGapFullMatched} →{' '}
            {headline.euRatGapFullMatched} EUR m), because exempt counterparties take their vega with them while BA-CVA, already at its floor, loses only a quarter of
            their diversified charge.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>Incentive to hedge.</strong> The exemptions create a hedging cliff on the counterparties they cover. A CDS on an exempt counterparty earns no
            relief and, on the thesis's reading, carries a market-risk charge, so its capital incentive is negative. The opt-in removes the cliff only in favour of BA-CVA
            ({headline.euBAnoOptInFull} → {headline.euBAoptInFull}), while it raises SA-CVA ({headline.euSAnoOptInFull} → {headline.euSAoptInFull}). Under SA-CVA the incentive
            to hedge is weak in any case, because a CDS cannot reach the interest rate delta and vega charges.
          </p>
        </InPlainWords>
        <Note title="Three qualifiers to say before anyone asks">
          (1) The unhedged ranking turns on the uncalibrated σ (break-even ≈ {headline.sigmaCrossBp.toFixed(0)} bp). (2) The hedged comparison is at zero hedging cost
          and unequal notionals (129 vs 23 EUR m of CDS); at a common notional BA-CVA still wins, by as little as 0.09 EUR m (<Link to="/hedging">Module 6</Link>).
          (3) “Basel scope” is CRR3 without the exemptions, not MAR50.
        </Note>
      </Section>

      <Section title="2. What changed between the drafts of 20 Nov and 15 Dec 2026">
        <p>
          If you last studied this app before the 15 Dec draft, these are the points that moved. No number moved: the results are still the v0.8 freeze, and every
          number of the earlier draft is unchanged. What changed is the vocabulary, the structure and the open points.
        </p>
        <ul className="changelog">
          <li><strong>Four named cases, used everywhere:</strong> Basel scope; EU scope, <em>selective</em> (only the counterparties in the charge hedged; was the “rational cell”); EU scope, <em>blanket</em> (every counterparty hedged, no opt-in; was the “economic-hedge case”); and EU scope, <em>opted in</em>. The selective case is the EU reference.</li>
          <li><strong>Chapters 1 and 9 are written.</strong> The research question now has a main question and four sub-questions (Box 1.1), and the thesis is framed by the predictions P1–P4. The hypotheses H1–H3 are dropped from the text.</li>
          <li><strong>Every chapter restructured for a reader new to the regulation:</strong> the rules sit in boxes with their articles (Boxes 3.1–3.6, 4.1–4.2, 5.1–5.2, 8.1), the running text carries no article numbers, and one running example goes through Chapters 3–6: Energy H in the charge, Industrial F exempt.</li>
          <li><strong>MAR50 checked:</strong> the exemptions and the opt-in have no Basel counterpart (MAR50.5); Basel's investment-grade and high-yield split is confirmed; the 0.65 discount scalar and the SA-CVA multiplier of one are the same in both texts, so §3.8 lists two EU departures, not three.</li>
          <li><strong>The exemptions now have a sourced purpose:</strong> recitals 63 and 64 of Regulation (EU) 2024/1623 (Box 8.1). §8.3 judges the exemptions against it, and the opt-in, which has none, by internal consistency.</li>
          <li><strong>The Art. 382(4b) report:</strong> Ch. 5 now says it covers the exempt transactions alone and is not computed; Figure 8.1 sets out what it contains and what it leaves open.</li>
          <li><strong>Experiment D's crossing is located:</strong> at the top exempt share SA-CVA is cheaper unhedged (by {headline.topShareUnhedgedBAminusSA}) and in the blanket case at every hedge ratio (by {headline.topShareBlanketFullBAminusSA} at a full hedge); everywhere else BA-CVA is cheaper.</li>
          <li><strong>Pillar 3:</strong> the legal basis is cited (Art. 434a and 445a), and the factor 12.5 is Art. 92(4)(e) with 92(6)(b). Box 7.1 describes the templates and Table 7.2 gives the verdicts (<Link to="/pillar3">Module 8</Link>).</li>
          <li><strong>Ch. 8:</strong> Table 8.1 replaces the limitation map and Box 8.1 collects the rules used (<Link to="/results">Module 7</Link>).</li>
          <li><strong>Appendices in order of first use:</strong> A symbols, B provisions, C implementation, D proofs, E register of choices (Table E.1, moved out of Ch. 5), F robustness, G combining, H hedge tenor tables, I Pillar 3, J provenance.</li>
        </ul>
      </Section>

      <Section title="3. Every choice the regulation does not settle">
        <p>
          An examiner will test whether you know which statements rest on the CRR3 text, which on a <em>reading</em> of it, and which on an assumption or a
          data constraint. For each one, know the reason, and which conclusion it could move.
        </p>
        <Toggle
          label="Kind"
          value={kind}
          onChange={setKind}
          options={[{ value: 'all', label: 'All' }, ...(Object.keys(choiceKindLabels) as ChoiceKind[]).map((k) => ({ value: k, label: choiceKindLabels[k] }))]}
        />
        <div className="table-wrap">
          <table className="data wrap">
            <thead><tr><th>Kind</th><th>Choice</th><th>Why</th><th>What it could move</th><th>Where</th></tr></thead>
            <tbody>
              {shownChoices.map((c) => (
                <tr key={c.choice}>
                  <td><span className={`kind-tag ${c.kind}`}>{choiceKindLabels[c.kind]}</span></td>
                  <td><strong>{c.choice}</strong></td><td>{c.why}</td><td>{c.moves}</td><td className="muted">{c.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="4. The question bank">
        <p className="muted">
          {defenceQuestions.length} questions. “Hostile examiner” questions follow the brief of the thesis's devil's-advocate reviewer: the weakest claims, the
          alternative explanations and the places where a result could flip. Where the honest answer includes a concession, it is shown under “Concede”.
        </p>
        <div className="defence-filters">
          <label className="select-label">
            Module
            <select value={topic} onChange={(e) => setTopic(e.target.value)}>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t === 'all' ? 'All modules' : t === 'general' ? 'General' : `${topicLabel(t)} · ${lessons.find((l) => l.id === t)?.title}`}
                </option>
              ))}
            </select>
          </label>
          <Toggle value={level} onChange={setLevel} options={[{ value: 'all', label: 'All' }, { value: 'core', label: 'Expect it' }, { value: 'hard', label: 'Hostile' }]} />
        </div>
        {qs.map((x) => (
          <DefenceCard key={x.q} {...x} topicLabel={topicLabel(x.topic)} />
        ))}
      </Section>

      <Section title="5. Numbers to know">
        <p className="muted">Say the number before you click. EUR m unless stated.</p>
        <div className="flashcards">
          {flashcards.map((f, i) => {
            const open = revealed.has(i);
            return (
              <button
                type="button"
                key={f.label}
                className="flashcard"
                onClick={() => setRevealed((s) => { const n = new Set(s); if (open) n.delete(i); else n.add(i); return n; })}
              >
                <div className="fc-label">{f.label}</div>
                {open ? <div className="fc-value">{f.value}</div> : <div className="fc-hidden">? ? ?</div>}
                {open && <div className="fc-context">{f.context}</div>}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="6. Open points in the draft">
        <p>These are known to the author and still open in the 15 Dec draft. An examiner reading a version with them still in could raise them, so have the answer ready.</p>
        <div className="table-wrap">
          <table className="data wrap">
            <thead><tr><th>Open point</th><th>What to say</th><th>Where</th></tr></thead>
            <tbody>
              {openItems.map((o) => (
                <tr key={o.item}><td>{o.item}</td><td>{o.say}</td><td className="muted">{o.where}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Takeaways
        items={[
          'Lead with the two-part answer, and give the three qualifiers before you are asked: σ, unequal notionals at zero hedging cost, and what “Basel scope” means.',
          'Keep readings and assumptions apart. The market-risk (Title IV) charge on hedges of exempt counterparties is a reading, and the 45 % narrowing does not depend on it.',
          'Concede what the thesis does not show: no swaption hedges, no calibrated σ, a stylised book with one dominant name, and Pillar 3 data that can only be consistent.',
          'Every number traces to a run folder and a macro. Say so when asked how you know a number is right.',
        ]}
      />
      <LessonFooter id="defence" />
    </article>
  );
}
