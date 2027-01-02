import { useEffect, useState } from 'react'
import { copy } from '../copy'
import { BASE } from '../links'
import { Link } from 'react-router'
import { resetHints } from '../hints'
import { useStore } from '../store'

const REPO = 'https://github.com/l0stpanda/sports-analytics-portfolio/tree/main/projects/doom_score'
const FIRST_VERSION = 'https://github.com/l0stpanda/doom-score'

export function HowItWorks() {
  const { model } = useStore()
  const [reset, setReset] = useState(false)
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView?.({block:'start'})
  }, [])
  const forecasts = model.leagues.map((league) => {
    const teams = model.teams.filter((team) => team.league === league && team.row !== null)
    const first = teams.find((team) => typeof team.row?.doom_score_1yr === 'number')
    const three = teams.find((team) => model.score3yr(team) !== null)
    const dates = [...new Set(teams.flatMap((team) => {
      const date = team.row?.forecast_as_of || team.row?.record_as_of
      return typeof date === 'string' && date ? [date] : []
    }))].sort()
    return {league, first, three, dates}
  })
  return (
    <div className="site-colors tone-2"><div className="main help-page how-page">
      <header className="how-intro">
        <p className="how-eyebrow">A guide to Doom Viz</p>
        <h1>How it works</h1>
        <p className="lede">Understand the score, explore the evidence, and see where the forecast is uncertain.</p>
      </header>
      <nav className="how-nav" aria-label="On this page">
        <a href="#doom-score">The score</a>
        <a href="#forecast-windows">Forecast windows</a>
        <a href="#charts">Reading the charts</a>
        <a href="#reliability">Reliability</a>
        <a href="#data-sources">Data and sources</a>
      </nav>

      <section id="doom-score" className="how-section" aria-labelledby="score-title">
        <h2 id="score-title">What is Doom Score?</h2>
        <p>Doom Score is a 1–100 measure of a team’s predicted performance relative to other teams in its own league. Higher means a worse outlook; 50 means a league-average forecast.</p>
        <ol className="score-guide" aria-label="Doom Score scale">
          <li><strong className="safe-ink">1</strong><span>Better outlook</span></li>
          <li><strong>50</strong><span>League average</span></li>
          <li><strong className="doom-ink">100</strong><span>Worse outlook</span></li>
        </ol>
        <p><strong>It is not a probability or a predicted win rate.</strong> A score of 80 does not mean an 80% chance of losing, and 50 does not mean a .500 win rate. It also does not mean the team is guaranteed to finish at a particular rank.</p>
        <p>Each team is compared with its own league. An NBA team and an NFL team with the same score have similar relative outlooks within their leagues, not equal absolute strength or equally reliable predictions.</p>
        <p>Scores from 45 through 55 use a neutral “Near league average” label. This is a display grouping to avoid overstating small differences, not a confidence interval or a change to the forecast.</p>
        <details className="how-technical">
          <summary>How is the number calculated?</summary>
          <p>The model predicts each team’s win rate. That is compared with .500, in units of how much the model’s predictions usually vary in that league, then converted using the standard normal cumulative distribution function.</p>
          <code>z = (.500 − predicted win rate) / usual spread of predictions in the league<br />score = round(100 × Φ(z)), clipped to 1–100</code>
          <p>This conversion puts a league-average forecast at 50. Approximately 16 and 84 are one standard deviation below and above average. The transformation is a display scale, not a calibrated probability or an empirical percentile rank.</p>
        </details>
      </section>

      <section id="forecast-windows" className="how-section" aria-labelledby="windows-title">
        <h2 id="windows-title">What period does it predict?</h2>
        <p>Use “One season” or “Three seasons” in the header to choose the forecast horizon. The main score, charts and explanations update together. “Three-season outlook” is about the average of the next season and the two after it. The team page shows the actual forecast years; it is not just a prediction for the third year.</p>
        <p>Every forecast starts with the season <strong>after the current one</strong>. During a season, scores use each team’s record so far and its current roster, with last season’s record mixed in early on. Between seasons, they use the last full season and the roster as it stands today.</p>
        <div className="how-table-wrap" role="region" aria-label="Available league forecasts" tabIndex={0}>
          <table className="how-table">
            <caption>Available forecast seasons in the loaded dataset</caption>
            <thead><tr><th scope="col">League</th><th scope="col">One season</th><th scope="col">Three-season window</th><th scope="col">Forecast snapshot</th></tr></thead>
            <tbody>{forecasts.map(({league, first, three, dates}) => <tr key={league}>
              <th scope="row">{league}</th>
              <td>{first ? model.forecastWindow(first, '1yr') ?? 'Season not supplied' : 'Unavailable'}</td>
              <td>{three ? model.forecastWindow(three, '3yr') ?? 'Season not supplied' : 'Unavailable'}</td>
              <td>{dates.length ? dates.join(', ') : 'No dated in-season update supplied'}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="muted">Snapshot dates describe information included in the saved forecast; scores are not live updates. The PWHL is too new for a three-season forecast.</p>
      </section>

      <section id="charts" className="how-section" aria-labelledby="charts-title">
        <h2 id="charts-title">How do I read the charts?</h2>
        <h3>Record and outlook are different</h3>
        <p>“Most recent season” shows the latest available observed win rate, with its season and cutoff date. Some leagues have season-so-far records; others have only a completed season. A team can have a strong previous record and a poor current outlook if its newer results or other inputs indicate a decline.</p>
        <p>On the chart, the horizontal position compares that record with the team’s league; it is not the raw win rate. The vertical position shows Doom Score, with better outlooks toward the top. Dashed lines mark the two league-relative midpoints.</p>
        <h3>The attribute bars explain the model</h3>
        <p>Every league uses the same five attributes: Results, Stars, Continuity, Draft and Age. Bars to the right push the forecast toward a worse outlook; bars to the left pull it toward a better one. Hover, focus or tap an attribute label for its definition.</p>
        <p>A longer bar means a larger contribution to this forecast, not a larger raw measurement. Results and Stars usually have the most influence. A zero contribution means the attribute has no effect in that fitted forecast; “n/a” means no measured contribution is available. Neither proves that the underlying attribute is unimportant in real sports.</p>
        <p>The contributions combine on the model’s standardized scale before conversion to the displayed score. They are model associations, not proven causes. An upward Draft bar does not mean that good picks make a team worse.</p>
        <h3>The map shows predicted outlook</h3>
        <p>The map’s colors blend nearby teams’ predicted outlooks using distance weights. The regional summary is the simple average for teams assigned to that region, so it need not exactly match the local heat color. League filters change which teams contribute. Gray areas indicate no nearby located teams, not a score of zero.</p>
        <h3>A forecast range expresses uncertainty</h3>
        <p>The three-season range is a nominal 80% prediction range based on historical errors. Wide ranges mean the future is difficult to pin down. They are not guarantees, and a range that crosses 50 allows outcomes on either side of the league average.</p>
      </section>

      <section id="reliability" className="how-section" aria-labelledby="reliability-title">
        <h2 id="reliability-title">How reliable is it?</h2>
        <p>Each past forecast was made with a model that had only seen earlier seasons, then checked against what happened. In testing, the five attributes together usually predicted a little better than last season’s record alone. The exceptions are three-season forecasts made mid-season, where they only matched it in the NFL and did slightly worse in the WNBA. The PWHL has too few seasons to test.</p>
        <p>“Right side of 50” counts past forecasts that agreed with the observed result about being above or below league average. It does <strong>not</strong> measure how close the numerical scores were. Predicting 95 when the observed score was 51 counts as the correct side, despite a large numerical error.</p>
        <p>The improvement is modest. Results explain most of the signal, the gains in MLB and the NFL are small enough that they could be luck, and the further ahead a forecast looks, the less certain it is. Forecasts made before rosters change are also less accurate than ones made after.</p>
        <p>The weights are learned from about ten seasons. Each league starts from what all six leagues have in common and moves toward its own pattern as far as its data supports. Small score differences can be noise.</p>
        <p><a href={REPO}>See the model, its tests and their results</a></p>
      </section>

      <section id="data-sources" className="how-section" aria-labelledby="data-title">
        <h2 id="data-title">Where does the data come from?</h2>
        <ul className="how-source-list">
          <li><strong>NBA and WNBA:</strong> NBA.com</li>
          <li><strong>MLB:</strong> MLB Stats API</li>
          <li><strong>NFL:</strong> nflverse</li>
          <li><strong>NHL:</strong> the NHL’s own API</li>
          <li><strong>PWHL:</strong> the league’s stats feed, and Wikipedia for its drafts</li>
        </ul>
        <p>Salaries, contracts, injuries, coaching changes and future draft picks aren’t included.</p>
        <p>Map locations for WNBA/PWHL are representative city/metro points, not verified arena entrances. Adding locations changes geographic coverage, not the team statistics or forecasts.</p>
        <p><a href="/doom-score/data/doom_scores_all_leagues.csv" download>Download current score data (CSV)</a> · <a href={REPO}>View the project repository</a></p>
        <p>The first version of Doom Score, including the design of these pages, was made with Adam and Leo: <a href={FIRST_VERSION}>see the original project</a>.</p>
      </section>

      <section className="how-section" aria-labelledby="tips-title">
        <h2 id="tips-title">Explore with the first-time tips</h2>
        <p>Search for a favorite team, choose a league, or use “Most doomed” and “Safest” to find a starting point. Open a team’s full page to inspect its forecast and compare it with another team.</p>
        <button type="button" className="chip" onClick={() => { resetHints(); setReset(true) }}>{copy.resetHints}</button>
        {reset && <span className="muted" role="status"> {copy.hintsReset}</span>}
        <p><Link className="link" to={BASE}>{copy.backHome}</Link></p>
      </section>
    </div></div>
  )
}
