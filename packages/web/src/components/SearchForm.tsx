import { useMemo } from 'react'
import { getSearchInfo, type SearchCriteria } from '@companion-engine/searcher'
import { SPECIES, RARITIES, EYES, HATS } from '@companion-engine/core'

interface SearchFormProps {
  criteria: SearchCriteria
  onChange: (criteria: SearchCriteria) => void
  isSearching: boolean
}

export function SearchForm({ criteria, onChange, isSearching }: SearchFormProps) {
  const handleChange = (field: keyof SearchCriteria, value: string | boolean | undefined) => {
    onChange({
      ...criteria,
      [field]: value,
    })
  }

  const handleReset = () => {
    onChange({
      species: undefined,
      rarity: undefined,
      eye: undefined,
      hat: undefined,
      shiny: undefined,
    })
  }

  return (
    <div className="form-group">
      <div className="form-row">
        <label>物种</label>
        <select
          value={criteria.species ?? ''}
          onChange={(e) => handleChange('species', e.target.value || undefined)}
          disabled={isSearching}
        >
          <option value="">任意</option>
          {SPECIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label>稀有度</label>
        <select
          value={criteria.rarity ?? ''}
          onChange={(e) => handleChange('rarity', e.target.value || undefined)}
          disabled={isSearching}
        >
          <option value="">任意</option>
          {RARITIES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label>眼睛</label>
        <select
          value={criteria.eye ?? ''}
          onChange={(e) => handleChange('eye', e.target.value || undefined)}
          disabled={isSearching}
        >
          <option value="">任意</option>
          {EYES.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label>帽子</label>
        <select
          value={criteria.hat ?? ''}
          onChange={(e) => handleChange('hat', e.target.value || undefined)}
          disabled={isSearching}
        >
          <option value="">任意</option>
          {HATS.map((h) => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
      </div>

      <div className="form-row checkbox-row">
        <input
          type="checkbox"
          id="shiny"
          checked={criteria.shiny ?? false}
          onChange={(e) => handleChange('shiny', e.target.checked)}
          disabled={isSearching}
        />
        <label htmlFor="shiny">闪光</label>
      </div>

      <button
        className="btn-secondary"
        onClick={handleReset}
        disabled={isSearching}
      >
        重置条件
      </button>
    </div>
  )
}
