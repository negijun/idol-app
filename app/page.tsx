'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Supabase接続情報
const supabaseUrl = 'https://ztmgmwdwnuxxbhrtyvpe.supabase.co';
const supabaseAnonKey = 'sb_publishable_H5b6Zr-paWWm_02GbdegJA_kT68KfuP';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

type EventLog = {
  id: string;
  date: string;
  title: string;
  group: string;
  member: string | null;
  venue: string | null;
  price: number;
  memo: string | null;
};

export default function IdolApp() {
  const [logs, setLogs] = useState<EventLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    date: '',
    title: '',
    group: '',
    member: '',
    venue: '',
    price: '',
    memo: '',
  });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .order('date', { ascending: false });

    if (error) console.error('データ取得エラー:', error);
    else if (data) setLogs(data as EventLog[]);
    setLoading(false);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleStartEdit = (log: EventLog) => {
    setEditingId(log.id);
    setForm({
      date: log.date || '',
      title: log.title || '',
      group: log.group || '',
      member: log.member || '',
      venue: log.venue || '',
      price: log.price ? log.price.toString() : '',
      memo: log.memo || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({
      date: '',
      title: '',
      group: '',
      member: '',
      venue: '',
      price: '',
      memo: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.group || !form.date) {
      alert('日付、イベント名、グループ名は必須です！');
      return;
    }

    const payload = {
      date: form.date,
      title: form.title,
      group: form.group,
      member: form.member || null,
      venue: form.venue || null,
      price: Number(form.price) || 0,
      memo: form.memo || null,
    };

    if (editingId) {
      const { data, error } = await supabase
        .from('logs')
        .update(payload)
        .eq('id', editingId)
        .select();

      if (error) {
        alert('更新に失敗しました: ' + error.message);
      } else if (data) {
        setLogs(
          logs.map((item) =>
            item.id === editingId ? (data[0] as EventLog) : item
          )
        );
        handleCancelEdit();
      }
    } else {
      const { data, error } = await supabase
        .from('logs')
        .insert([payload])
        .select();

      if (error) {
        alert('保存に失敗しました: ' + error.message);
      } else if (data) {
        setLogs([data[0] as EventLog, ...logs]);
        handleCancelEdit();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('この参戦ログを削除しますか？')) return;
    const { error } = await supabase.from('logs').delete().eq('id', id);
    if (error) {
      alert('削除に失敗しました: ' + error.message);
    } else {
      setLogs(logs.filter((log) => log.id !== id));
      if (editingId === id) handleCancelEdit();
    }
  };

  // 集計計算（全体 ＆ 今月分）
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const currentYearMonth = `${year}-${String(month).padStart(2, '0')}`;
  const currentYearMonthLabel = `${year}年${month}月`;

  const currentMonthLogs = logs.filter(
    (log) => log.date && log.date.startsWith(currentYearMonth)
  );

  const totalCount = logs.length;
  const currentMonthCount = currentMonthLogs.length;

  const totalPrice = logs.reduce((acc, cur) => acc + Number(cur.price || 0), 0);
  const currentMonthPrice = currentMonthLogs.reduce(
    (acc, cur) => acc + Number(cur.price || 0),
    0
  );

  return (
    <div
      style={{
        maxWidth: '800px',
        margin: '0 auto',
        padding: '20px',
        fontFamily: 'sans-serif',
      }}
    >
      <header
        style={{
          borderBottom: '2px solid #ec4899',
          paddingBottom: '10px',
          marginBottom: '20px',
        }}
      >
        <h1 style={{ color: '#ec4899', margin: 0 }}>🎤 アイドル参戦管理 App</h1>
        <p style={{ color: '#666', fontSize: '14px', marginTop: '5px' }}>
          Database Connected (Supabase) ⚡️
        </p>
      </header>

      {/* サマリーエリア（全合計 ＆ 今月合計 を行分けで表示） */}
      <div style={{ display: 'grid', gap: '15px', marginBottom: '20px' }}>
        {/* 参戦回数 */}
        <div
          style={{
            background: '#fdf2f8',
            padding: '15px',
            borderRadius: '8px',
            border: '1px solid #fbcfe8',
          }}
        >
          <div
            style={{
              fontWeight: 'bold',
              color: '#be185d',
              marginBottom: '8px',
              fontSize: '14px',
            }}
          >
            📊 参戦回数
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '4px',
              fontSize: '14px',
            }}
          >
            <span style={{ color: '#4b5563' }}>これまでの累計:</span>
            <span style={{ fontWeight: 'bold', color: '#9d174d' }}>
              {totalCount} 回
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '14px',
            }}
          >
            <span style={{ color: '#4b5563' }}>
              今月 ({currentYearMonthLabel}):
            </span>
            <span style={{ fontWeight: 'bold', color: '#ec4899' }}>
              {currentMonthCount} 回
            </span>
          </div>
        </div>

        {/* チケット代合計 */}
        <div
          style={{
            background: '#f0fdf4',
            padding: '15px',
            borderRadius: '8px',
            border: '1px solid #bbf7d0',
          }}
        >
          <div
            style={{
              fontWeight: 'bold',
              color: '#15803d',
              marginBottom: '8px',
              fontSize: '14px',
            }}
          >
            💰 使ったチケット代
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '4px',
              fontSize: '14px',
            }}
          >
            <span style={{ color: '#4b5563' }}>これまでの累計:</span>
            <span style={{ fontWeight: 'bold', color: '#166534' }}>
              ¥{totalPrice.toLocaleString()}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '14px',
            }}
          >
            <span style={{ color: '#4b5563' }}>
              今月 ({currentYearMonthLabel}):
            </span>
            <span style={{ fontWeight: 'bold', color: '#16a34a' }}>
              ¥{currentMonthPrice.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* 入力 / 編集フォーム（1行1項目ずつの縦並びレイアウト） */}
      <section
        style={{
          background: editingId ? '#fff7ed' : '#f9fafb',
          border: editingId ? '2px solid #f97316' : '1px solid #e5e7eb',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '30px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px',
          }}
        >
          <h2
            style={{
              fontSize: '18px',
              margin: 0,
              color: editingId ? '#c2410c' : '#111',
            }}
          >
            {editingId ? '✏️ 参戦ログを編集する' : '➕ 参戦履歴を追加する'}
          </h2>
          {editingId && (
            <button
              onClick={handleCancelEdit}
              style={{
                background: '#6b7280',
                color: '#fff',
                border: 'none',
                padding: '4px 10px',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              キャンセル
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: '#374151',
                marginBottom: '4px',
                fontWeight: 'bold',
              }}
            >
              年月日 <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: '#374151',
                marginBottom: '4px',
                fontWeight: 'bold',
              }}
            >
              グループ名 <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              name="group"
              placeholder="例: ○○少女"
              value={form.group}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: '#374151',
                marginBottom: '4px',
                fontWeight: 'bold',
              }}
            >
              イベント名 / ツアー名 <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              name="title"
              placeholder="例: 夏の全国ツアー2026"
              value={form.title}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: '#374151',
                marginBottom: '4px',
                fontWeight: 'bold',
              }}
            >
              推しメン
            </label>
            <input
              type="text"
              name="member"
              placeholder="例: ○○ちゃん"
              value={form.member}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: '#374151',
                marginBottom: '4px',
                fontWeight: 'bold',
              }}
            >
              会場
            </label>
            <input
              type="text"
              name="venue"
              placeholder="例: Zepp Haneda"
              value={form.venue}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: '#374151',
                marginBottom: '4px',
                fontWeight: 'bold',
              }}
            >
              チケット代 (円)
            </label>
            <input
              type="number"
              name="price"
              placeholder="例: 8500"
              value={form.price}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: '#374151',
                marginBottom: '4px',
                fontWeight: 'bold',
              }}
            >
              メモ（セットリスト、感想など）
            </label>
            <textarea
              name="memo"
              placeholder="感想や整理番号など"
              value={form.memo}
              onChange={handleChange}
              rows={3}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              background: editingId ? '#f97316' : '#ec4899',
              color: '#fff',
              padding: '12px',
              border: 'none',
              borderRadius: '4px',
              fontWeight: 'bold',
              fontSize: '14px',
              cursor: 'pointer',
              marginTop: '5px',
            }}
          >
            {editingId ? '変更を更新して保存' : 'Supabaseにデータを保存'}
          </button>
        </form>
      </section>

      {/* 参戦履歴一覧 */}
      <section>
        <h2 style={{ fontSize: '18px', marginBottom: '15px' }}>
          📋 参戦ログ一覧
        </h2>
        {loading ? (
          <p>データを読み込み中...</p>
        ) : logs.length === 0 ? (
          <p style={{ color: '#888' }}>まだ参戦ログがありません。</p>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '15px',
                marginBottom: '15px',
                background: '#fff',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  display: 'flex',
                  gap: '8px',
                }}
              >
                <button
                  onClick={() => handleStartEdit(log)}
                  style={{
                    border: '1px solid #f97316',
                    background: '#fff7ed',
                    color: '#c2410c',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  ✏️ 編集
                </button>
                <button
                  onClick={() => handleDelete(log.id)}
                  style={{
                    border: '1px solid #fee2e2',
                    background: '#fef2f2',
                    color: '#dc2626',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  ✖ 削除
                </button>
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: '15px',
                  color: '#666',
                  fontSize: '12px',
                }}
              >
                <span>📅 {log.date}</span>
                <span>📍 {log.venue || '会場未設定'}</span>
              </div>
              <h3
                style={{
                  margin: '5px 0',
                  fontSize: '16px',
                  color: '#111',
                  paddingRight: '120px',
                }}
              >
                {log.title}
              </h3>
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  margin: '5px 0',
                  fontSize: '14px',
                }}
              >
                <span
                  style={{
                    background: '#fce7f3',
                    color: '#be185d',
                    padding: '2px 8px',
                    borderRadius: '12px',
                  }}
                >
                  {log.group}
                </span>
                {log.member && (
                  <span
                    style={{
                      background: '#f3e8ff',
                      color: '#6b21a8',
                      padding: '2px 8px',
                      borderRadius: '12px',
                    }}
                  >
                    推し: {log.member}
                  </span>
                )}
                <span
                  style={{
                    marginLeft: 'auto',
                    fontWeight: 'bold',
                    color: '#059669',
                  }}
                >
                  ¥{Number(log.price).toLocaleString()}
                </span>
              </div>
              {log.memo && (
                <p
                  style={{
                    fontSize: '13px',
                    color: '#4b5563',
                    background: '#f9fafb',
                    padding: '8px',
                    borderRadius: '4px',
                    margin: '8px 0 0 0',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {log.memo}
                </p>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}
