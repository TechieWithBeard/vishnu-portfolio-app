import React, { useState, useEffect } from 'react';
import { SkillCategoryItem } from '../../types/admin.types';
import { AdminApi } from '../../services/api.service';

interface SkillsTabProps {
  onShowToast: (type: 'success' | 'error', text: string) => void;
  onRefreshStats: () => void;
}

export const SkillsTab: React.FC<SkillsTabProps> = ({
  onShowToast,
  onRefreshStats,
}) => {
  const [categories, setCategories] = useState<SkillCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Per-category AI autocomplete state
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});
  const [suggestionsByCat, setSuggestionsByCat] = useState<Record<string, string[]>>({});
  const [suggestingCatId, setSuggestingCatId] = useState<string | null>(null);

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    try {
      setLoading(true);
      const data = await AdminApi.getSkills();
      setCategories(data);
    } catch (err: any) {
      onShowToast('error', `Failed to load skills: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateItems = (id: string, text: string) => {
    const items = text.split(',').map((s) => s.trim()).filter(Boolean);
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, items } : cat))
    );
  };

  const handleAddSkill = (catId: string, skillRaw: string) => {
    const skill = skillRaw.trim();
    if (!skill) return;
    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id !== catId) return cat;
        if (cat.items.some((i) => i.toLowerCase() === skill.toLowerCase())) {
          return cat;
        }
        return { ...cat, items: [...cat.items, skill] };
      })
    );
    setSuggestionsByCat((prev) => ({
      ...prev,
      [catId]: (prev[catId] || []).filter(
        (s) => s.toLowerCase() !== skill.toLowerCase()
      ),
    }));
  };

  const handleRemoveSkill = (catId: string, skillToRemove: string) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === catId
          ? { ...cat, items: cat.items.filter((i) => i !== skillToRemove) }
          : cat
      )
    );
  };

  const handleAiSuggest = async (cat: SkillCategoryItem, queryOverride?: string) => {
    const query = queryOverride ?? draftInputs[cat.id] ?? '';
    try {
      setSuggestingCatId(cat.id);
      const res = await AdminApi.aiAutocompleteSkills({
        categoryLabel: cat.categoryLabel,
        existingSkills: cat.items,
        query,
      });
      setSuggestionsByCat((prev) => ({
        ...prev,
        [cat.id]: res.suggestions || [],
      }));
      if (!res.suggestions?.length) {
        onShowToast('success', 'No additional suggestions for that query.');
      }
    } catch (err: any) {
      onShowToast('error', `AI autocomplete failed: ${err.message}`);
    } finally {
      setSuggestingCatId(null);
    }
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);
      await AdminApi.updateSkills(categories);
      onShowToast('success', 'Skills matrix updated and synced to API!');
      onRefreshStats();
    } catch (err: any) {
      onShowToast('error', `Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Skills &amp; Technical Competencies</h1>
          <p className="page-subtitle">
            Configure categorized skill matrices with AI autocomplete suggestions.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleSaveAll}
          disabled={saving}
        >
          {saving ? 'Saving...' : '💾 Save All Skills'}
        </button>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-muted)' }}>Loading skills...</div>
      ) : (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {categories.map((cat) => {
            const draft = draftInputs[cat.id] || '';
            const suggestions = suggestionsByCat[cat.id] || [];
            const isSuggesting = suggestingCatId === cat.id;

            return (
              <div key={cat.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{cat.categoryLabel}</h2>
                  <span className="tag-badge" style={{ background: 'var(--accent-subtle)', color: '#60a5fa' }}>
                    {cat.items.length} skills
                  </span>
                </div>

                {/* Quick Add + AI Autocomplete Bar */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                  <input
                    className="form-input"
                    style={{ flex: '1 1 220px' }}
                    value={draft}
                    onChange={(e) =>
                      setDraftInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (draft.trim()) {
                          handleAddSkill(cat.id, draft);
                          setDraftInputs((prev) => ({ ...prev, [cat.id]: '' }));
                        }
                      }
                    }}
                    placeholder={`Add skill to ${cat.categoryLabel} (press Enter or click AI Suggest)...`}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      if (draft.trim()) {
                        handleAddSkill(cat.id, draft);
                        setDraftInputs((prev) => ({ ...prev, [cat.id]: '' }));
                      }
                    }}
                    disabled={!draft.trim()}
                  >
                    + Add
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleAiSuggest(cat)}
                    disabled={isSuggesting}
                    style={{ borderColor: 'rgba(56, 189, 248, 0.4)', color: '#38bdf8' }}
                  >
                    {isSuggesting ? '✨ Thinking...' : '✨ AI Autocomplete'}
                  </button>
                </div>

                {/* AI Autocomplete Suggestions Strip */}
                {suggestions.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '0.4rem',
                      marginBottom: '0.85rem',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '8px',
                      background: 'rgba(56, 189, 248, 0.07)',
                      border: '1px solid rgba(56, 189, 248, 0.22)',
                    }}
                  >
                    <span style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 600 }}>
                      ✨ Suggestions:
                    </span>
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => {
                          handleAddSkill(cat.id, suggestion);
                          setDraftInputs((prev) => ({ ...prev, [cat.id]: '' }));
                        }}
                        className="tag-badge"
                        style={{
                          cursor: 'pointer',
                          background: 'rgba(15, 23, 42, 0.7)',
                          borderColor: 'rgba(56, 189, 248, 0.35)',
                          color: '#e0f2fe',
                          fontSize: '0.76rem',
                        }}
                      >
                        + {suggestion}
                      </button>
                    ))}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Bulk Edit (comma separated)</label>
                  <input
                    className="form-input"
                    value={cat.items.join(', ')}
                    onChange={(e) => handleUpdateItems(cat.id, e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                  {cat.items.map((skill, i) => (
                    <span
                      key={`${skill}-${i}`}
                      className="tag-badge"
                      style={{
                        background: 'rgba(255, 255, 255, 0.06)',
                        padding: '0.3rem 0.65rem',
                        fontSize: '0.8rem',
                        color: 'var(--text-primary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(cat.id, skill)}
                        aria-label={`Remove ${skill}`}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: 0,
                          fontSize: '0.75rem',
                          lineHeight: 1,
                        }}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
