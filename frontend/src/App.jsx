import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Upload,
  Loader2,
  ChevronLeft,
  FileText,
  Calendar,
  Send,
  ClipboardCheck,
  Check,
  FileCode,
  Paperclip,
  RotateCcw
} from 'lucide-react';

function App() {
  const [step, setStep] = useState('idle'); // idle, processing, extract-done, result
  const [extractedText, setExtractedText] = useState("");
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [checkedItems, setCheckedItems] = useState([]);
  const [error, setError] = useState(null);

  const reset = () => {
    setStep('idle');
    setExtractedText("");
    setSummaryData(null);
    setCheckedItems([]);
    setError(null);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0] || event.dataTransfer?.files?.[0];
    if (!file || file.type !== "application/pdf") {
      alert("PDF 파일만 업로드 가능합니다.");
      return;
    }

    setStep('processing');
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Upload failed");
      }

      const data = await response.json();

      // Backend response mapping
      // data = { original_text_preview: "...", summary: "JSON string" }

      const parsedSummary = JSON.parse(data.summary);

      // Transform logic to match sample.html UI expectation
      const transformedData = {
        project_name: parsedSummary.사업_기본정보?.사업명 || "사업명 없음",
        schedule: parsedSummary.주요_일정?.접수기간 || "기간 정보 없음",
        method: parsedSummary.접수_방법?.시스템명 || "접수 방법 정보 없음",
        checklist: (parsedSummary.제출서류_체크리스트 || []).map(item => ({
          name: item.서류명,
          is_required: item.필수여부 === "필수" || item.필수여부 === true,
          format: item.제출형식,
          form: item.관련서식,
          remarks: item.비고
        }))
      };

      setExtractedText(data.original_text_preview || "텍스트를 추출할 수 없습니다.");
      setSummaryData(transformedData);
      setCheckedItems(new Array(transformedData.checklist.length).fill(false));

      // In sample.html, there's a 2-step process (extract -> summarize). 
      // Our backend does both in one go. We can show 'extract-done' state with the text, 
      // then user clicks 'generate summary' to see the result, or show result immediately.
      // To mimic sample.html flow:
      // 1. Show extracted text (simulated 'extract-done' step)
      // 2. User clicks 'AI 정밀 요약 실행' -> show result.
      // Since backend gives both, we can just save data and switch steps.

      setStep('extract-done');

    } catch (err) {
      console.error(err);
      setError(err.message);
      setStep('idle');
      alert(`오류 발생: ${err.message}`);
    }
  };

  const goToResult = () => {
    setLoading(true);
    // Simulate processing delay for effect since we already have the data
    setTimeout(() => {
      setStep('result');
      setLoading(false);
    }, 1000);
  };

  const toggleCheck = (index) => {
    const newChecked = [...checkedItems];
    newChecked[index] = !newChecked[index];
    setCheckedItems(newChecked);
  };

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="bg-slate-900 p-1.5 rounded-sm">
              <Sparkles className="text-white w-4 h-4" />
            </div>
            <span className="font-bold text-lg tracking-tight">AI Summarizer</span>
          </div>
          <button onClick={reset} className="text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors uppercase tracking-widest">
            Reset
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12 md:py-20">
        {step === 'idle' && (
          <div className="max-w-2xl mx-auto border border-slate-200 p-12">
            <div className="text-center mb-10">
              <h1 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">공고문 요약 서비스</h1>
              <p className="text-slate-500 text-base">PDF 파일을 업로드하여 사업 조건과 서류 정보를 확인하세요.</p>
            </div>
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFileUpload(e); }}
              className={`relative border-2 border-dashed p-16 transition-all duration-300 flex flex-col items-center justify-center ${isDragging ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:border-slate-400'}`}
            >
              <Upload className={`w-10 h-10 mb-6 ${isDragging ? 'text-slate-900' : 'text-slate-300'}`} />
              <h3 className="text-lg font-bold mb-2 text-center">PDF 파일을 여기에 드롭하세요</h3>
              <p className="text-slate-400 text-sm mb-8 font-medium">또는 시스템에서 파일 선택</p>
              <label className="cursor-pointer bg-slate-900 text-white px-10 py-3.5 font-bold text-sm transition-all hover:bg-slate-800 active:scale-95">
                파일 선택
                <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="py-24 flex flex-col items-center justify-center text-center">
            <Loader2 className="text-slate-900 w-12 h-12 animate-spin mb-6" />
            <h3 className="text-xl font-bold mb-2">문서 분석 중</h3>
            <p className="text-slate-400 text-sm font-medium tracking-wide">AI가 데이터를 추출하고 있습니다.</p>
          </div>
        )}

        {step === 'extract-done' && (
          <div className="max-w-2xl mx-auto border border-slate-200 p-10 animate-in">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
              <button onClick={reset} className="flex items-center gap-1.5 text-slate-400 hover:text-slate-900 text-sm font-bold">
                <ChevronLeft className="w-4 h-4" /> 뒤로가기
              </button>
              <span className="text-xs font-bold text-slate-900 bg-slate-100 px-3 py-1 uppercase tracking-widest">Ready</span>
            </div>
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-4 text-slate-400">
                <FileText className="w-5 h-5" />
                <h4 className="font-bold text-sm uppercase tracking-widest">Extracted Content</h4>
              </div>
              <div className="bg-slate-50 p-6 mb-8 max-h-[350px] overflow-y-auto custom-scrollbar border border-slate-100">
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap font-medium">{extractedText}</p>
              </div>
              <button
                onClick={goToResult}
                disabled={loading}
                className="w-full bg-slate-900 text-white py-4 font-bold text-base flex items-center justify-center gap-2 transition-all hover:bg-slate-800 active:scale-95 disabled:opacity-70"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {loading ? "분석 중..." : "AI 정밀 요약 실행"}
              </button>
            </div>
          </div>
        )}

        {step === 'result' && summaryData && (
          <div className="animate-in">
            <div className="mb-12 border-b-2 border-slate-900 pb-10">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Summary Report</div>
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-10">{summaryData.project_name}</h2>
              <div className="space-y-5">
                <div className="flex items-center gap-4 text-slate-700">
                  <Calendar className="w-5 h-5 text-slate-900 shrink-0" />
                  <div className="flex gap-2 text-[15px] font-medium leading-tight">
                    <span className="font-bold text-slate-900 shrink-0">신청 일정:</span>
                    <span className="text-slate-600">{summaryData.schedule}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-slate-700">
                  <Send className="w-5 h-5 text-slate-900 shrink-0" />
                  <div className="flex gap-2 text-[15px] font-medium leading-tight">
                    <span className="font-bold text-slate-900 shrink-0">접수 방법:</span>
                    <span className="text-slate-600">{summaryData.method}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 mb-12 shadow-sm">
              <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ClipboardCheck className="w-5 h-5 text-slate-900" />
                  <h5 className="font-bold text-lg text-slate-900 uppercase tracking-tight">제출 서류 상세 체크리스트</h5>
                </div>
                <div className="text-[13px] font-bold text-slate-900 bg-white border border-slate-200 px-3 py-1">
                  완료 {checkedItems.filter(v => v).length} / {summaryData.checklist.length}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="bg-white border-b border-slate-200">
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center w-20">체크</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest w-[30%]">서류명</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest w-24 text-center border-x border-slate-100">필수</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest w-32 border-r border-slate-100">제출 형식</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest w-32 border-r border-slate-100">관련 서식</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">비고</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summaryData.checklist.map((doc, index) => (
                      <tr key={index} onClick={() => toggleCheck(index)} className={`group cursor-pointer transition-colors ${checkedItems[index] ? 'bg-slate-50' : 'hover:bg-slate-50/50'}`}>
                        <td className="px-6 py-5">
                          <div className="flex justify-center">
                            <div className={`w-6 h-6 flex items-center justify-center border-2 transition-all ${checkedItems[index] ? 'bg-slate-900 border-slate-900' : 'bg-white border-slate-400 group-hover:border-slate-600'}`}>
                              {checkedItems[index] && <Check className="w-4 h-4 text-white stroke-[4px]" />}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`text-[14px] font-bold leading-tight ${checkedItems[index] ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{doc.name}</span>
                        </td>
                        <td className="px-6 py-5 text-center border-x border-slate-100">
                          {doc.is_required ? <span className="text-[10px] font-black text-red-600 border border-red-200 px-1.5 py-0.5 uppercase tracking-tighter bg-red-50">필수</span> : <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">선택</span>}
                        </td>
                        <td className="px-6 py-5 border-r border-slate-100">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase"><FileCode className="w-3.5 h-3.5 opacity-50" />{doc.format || "-"}</div>
                        </td>
                        <td className="px-6 py-5 border-r border-slate-100">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500"><Paperclip className="w-3.5 h-3.5 opacity-50" />{doc.form || "-"}</div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`text-[13px] leading-relaxed font-medium ${checkedItems[index] ? 'text-slate-300' : 'text-slate-500'}`}>{doc.remarks || "-"}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <button onClick={reset} className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-900 font-bold text-sm uppercase tracking-widest transition-colors">
                <RotateCcw className="w-4 h-4" /> 다시 분석하기
              </button>
              <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Final Report Summary</div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-20 text-center border-t border-slate-100 mt-20">
        <p className="text-slate-300 text-[10px] font-bold tracking-[0.4em] uppercase mb-4">Gemini AI Analysis Engine</p>
        <p className="text-slate-400 text-xs font-medium">© 2026 Summarizer.ai • 분석 결과는 참조용이며 공고 원문을 반드시 확인하십시오.</p>
      </footer>
    </div>
  );
}

export default App;
