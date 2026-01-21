import React, { useState } from 'react';
import { FileText, CheckCircle2, Circle } from 'lucide-react';

const ResultDisplay = ({ result }) => {
    const [checkedItems, setCheckedItems] = useState({});

    if (!result) return null;

    let parsedData = null;
    try {
        const cleanJson = result.summary.replace(/```json\n?|```/g, '').trim();
        parsedData = JSON.parse(cleanJson);
    } catch (e) {
        console.warn("Failed to parse JSON summary:", e);
    }

    // Toggle checklist item
    const toggleItem = (idx) => {
        setCheckedItems(prev => ({
            ...prev,
            [idx]: !prev[idx]
        }));
    };

    if (!parsedData) {
        return (
            <div className="w-full max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-xl border border-red-100">
                <h3 className="text-lg font-bold text-red-600 mb-2">분석 오류</h3>
                <p className="text-gray-600">데이터를 JSON으로 변환하지 못했습니다. 원본 요약을 확인하세요.</p>
                <div className="mt-4 p-4 bg-gray-50 rounded-xl whitespace-pre-wrap">{result.summary}</div>
            </div>
        );
    }

    const { 사업_기본정보, 주요_일정, 접수_방법, 제출서류_체크리스트 } = parsedData;

    return (
        <div className="w-full max-w-3xl mx-auto space-y-8 pb-20">

            {/* Header Section */}
            <div className="text-center space-y-3 pt-6">
                <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold tracking-wider uppercase mb-2">
                    AI ANALYSIS RESULT
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight">
                    {사업_기본정보?.사업명 || "사업명 정보 없음"}
                </h2>
                <div className="flex justify-center flex-wrap gap-2 text-sm text-gray-500">
                    {사업_기본정보?.소관부처_전문기관 && <span>{사업_기본정보.소관부처_전문기관}</span>}
                    {사업_기본정보?.공고번호 && (
                        <>
                            <span className="text-gray-300">|</span>
                            <span>{사업_기본정보.공고번호}</span>
                        </>
                    )}
                </div>
            </div>

            {/* Combined Info Section - Clean Inline Text */}
            <div className="text-center border-t border-b border-gray-200 py-6 px-4">
                <h3 className="sr-only">사업 일정 및 접수 방법</h3>
                <div className="text-gray-800 text-sm leading-7 font-medium">
                    <span className="inline-block mx-2">
                        <span className="font-bold text-gray-900">접수기간:</span> {주요_일정?.접수기간 || "정보 없음"}
                    </span>
                    {주요_일정?.평가기간 && (
                        <span className="inline-block mx-2">
                            <span className="text-gray-300 mr-2">/</span>
                            <span className="font-bold text-gray-900">평가기간:</span> {주요_일정.평가기간}
                        </span>
                    )}
                    <span className="inline-block mx-2">
                        <span className="text-gray-300 mr-2">/</span>
                        <span className="font-bold text-gray-900">접수시스템:</span> {접수_방법?.시스템명 || "정보 없음"}
                    </span>
                    <span className="inline-block mx-2">
                        <span className="text-gray-300 mr-2">/</span>
                        <span className="font-bold text-gray-900">제출방식:</span> {접수_방법?.제출방식 || "정보 없음"}
                    </span>
                </div>
            </div>

            {/* Checklist Section */}
            <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                    <div className="flex items-center gap-2">
                        <FileText size={20} className="text-green-600" />
                        <h2 className="text-lg font-bold text-gray-900">제출 서류 상세 체크리스트</h2>
                    </div>
                    <span className="bg-gray-100 text-gray-500 px-3 py-1 rounded-full text-xs font-semibold">
                        {Object.values(checkedItems).filter(Boolean).length} / {제출서류_체크리스트?.length || 0} 완료
                    </span>
                </div>

                {/* Checklist Header */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-50/50 rounded-lg">
                    <div className="col-span-1 text-center">확인</div>
                    <div className="col-span-11 grid grid-cols-3 gap-4">
                        <div className="col-span-1 pl-2">서류명 / 필수</div>
                        <div className="col-span-1">형식 & 서식</div>
                        <div className="col-span-1">비고</div>
                    </div>
                </div>

                <div className="divide-y divide-gray-100 border-t border-b border-gray-100">
                    {제출서류_체크리스트?.map((item, idx) => {
                        const isChecked = checkedItems[idx] || false;
                        const isEssential = item.필수여부 === '필수';

                        return (
                            <div
                                key={idx}
                                onClick={() => toggleItem(idx)}
                                className="group relative flex items-start py-4 px-4 cursor-pointer hover:bg-gray-50 transition-colors"
                            >
                                {/* Checkbox Column */}
                                <div className="absolute left-4 top-4 mt-0.5 flex items-center justify-center w-8">
                                    <div className={`
                                        w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200
                                        ${isChecked
                                            ? 'bg-green-500 border-green-500 text-white'
                                            : 'bg-white border-gray-300 group-hover:border-gray-400 text-transparent'
                                        }
                                    `}>
                                        <CheckCircle2 size={14} strokeWidth={4} />
                                    </div>
                                </div>

                                {/* Content Columns */}
                                <div className="pl-12 w-full grid grid-cols-1 md:grid-cols-3 gap-y-2 gap-x-4 items-center">
                                    {/* Column 1: Document Name & Essential Tag */}
                                    <div className="flex flex-col gap-1">
                                        <h4 className={`text-sm font-semibold transition-colors leading-snug ${isChecked ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                                            {item.서류명}
                                        </h4>
                                        {isEssential && (
                                            <span className="self-start inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-500 border border-red-100 tracking-tighter">
                                                필수
                                            </span>
                                        )}
                                    </div>

                                    {/* Column 2: Format & Form */}
                                    <div className="text-gray-600 text-xs flex flex-wrap gap-2 items-center">
                                        <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded border border-blue-100 font-medium">
                                            {item.제출형식 || "PDF"}
                                        </span>
                                        {item.관련서식 && (
                                            <span className="text-gray-500">
                                                {item.관련서식}
                                            </span>
                                        )}
                                    </div>

                                    {/* Column 3: Remarks */}
                                    <div className="text-xs text-gray-500 leading-relaxed break-keep">
                                        {item.비고 || "-"}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {(!제출서류_체크리스트 || 제출서류_체크리스트.length === 0) && (
                        <div className="text-center py-12 bg-gray-50 rounded-[2rem] text-gray-400">
                            제출 서류 정보가 없습니다.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ResultDisplay;
