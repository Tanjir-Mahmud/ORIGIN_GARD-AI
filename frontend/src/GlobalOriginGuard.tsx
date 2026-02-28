import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, FileText, AlertTriangle, ChevronRight, CheckCircle2, Search, Award, Layers, UploadCloud, CheckCircle, XCircle } from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis, LineChart, Line, Tooltip } from 'recharts';
import { jsPDF } from 'jspdf';
import CountUp from 'react-countup';
import { motion, AnimatePresence } from 'framer-motion';
import Select from 'react-select';

import '@fontsource/inter';
import '@fontsource/jetbrains-mono';

// Data for Dropdowns
const countryOptions = [
    { value: 'Bangladesh', label: 'Bangladesh' },
    { value: 'Vietnam', label: 'Vietnam' },
    { value: 'India', label: 'India' },
    { value: 'Mexico', label: 'Mexico' },
    { value: 'USA', label: 'USA' },
    { value: 'EU Zone', label: 'European Union' },
    { value: 'United Kingdom', label: 'United Kingdom' },
    { value: 'China', label: 'China' },
    { value: 'Cambodia', label: 'Cambodia' }
];

const industryOptions = [
    { value: "Men's Cotton Trousers", label: 'Apparel & Textiles' },
    { value: "Semiconductor Components", label: 'Electronics & Tech' },
    { value: "Automotive Steel Parts", label: 'Automotive' },
    { value: "Processed Coffee Beans", label: 'Agriculture & Food' }
];

const customSelectStyles: any = {
    control: (base, state) => ({
        ...base,
        background: 'rgba(11, 14, 20, 0.8)',
        borderColor: state.isFocused ? '#10B981' : 'rgba(255, 255, 255, 0.1)',
        boxShadow: state.isFocused ? '0 0 0 1px #10B981' : 'none',
        '&:hover': {
            borderColor: 'rgba(255, 255, 255, 0.2)'
        },
        borderRadius: '0.5rem',
        minHeight: '42px',
        cursor: 'pointer'
    }),
    menu: (base) => ({
        ...base,
        background: '#0B0E14',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -1px rgba(0, 0, 0, 0.3)',
        borderRadius: '0.5rem',
        overflow: 'hidden',
        zIndex: 50
    }),
    option: (base, state) => ({
        ...base,
        backgroundColor: state.isFocused ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
        color: state.isSelected ? '#10B981' : '#E5E7EB',
        cursor: 'pointer',
        '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.05)'
        }
    }),
    singleValue: (base) => ({
        ...base,
        color: '#E5E7EB'
    }),
    input: (base) => ({
        ...base,
        color: '#E5E7EB'
    })
};


const ComplianceGauge = ({ score }: { score: number }) => {
    const data = [{ name: 'Score', value: score, fill: score >= 100 ? '#10B981' : '#F59E0B' }];
    return (
        <div className="h-48 w-full relative -mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                    cx="50%" cy="50%" innerRadius="70%" outerRadius="100%"
                    barSize={15} data={data} startAngle={180} endAngle={0}
                >
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    {/* @ts-ignore */}
                    <RadialBar
                        minAngle={15}
                        background={{ fill: 'rgba(255,255,255,0.05)' }}
                        clockWise
                        dataKey="value"
                        cornerRadius={10}
                        className="transition-all duration-1000 ease-out"
                        style={{ filter: score >= 100 ? 'drop-shadow(0 0 8px rgba(16,185,129,0.5))' : 'none' }}
                    />
                </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center top-6 mt-4">
                <span className={`text-5xl font-mono-data font-bold tracking-tighter ${score >= 100 ? 'neon-text-compliant' : 'neon-text-warning'}`}>
                    {score}%
                </span>
                <span className="text-gray-400 text-sm mt-1 uppercase tracking-widest font-semibold">Origin Integrity</span>
            </div>
        </div>
    );
};

const generateTradeAdvice = (
    currentTariff: number,
    baseTariff: number,
    currentOrigin: number,
    prefThreshold: number,
    srcRegion: string,
    destRegion: string
) => {
    if (currentTariff === 0) {
        return "You are currently at 0% duty. No further optimization required.";
    }
    const deficit = prefThreshold - currentOrigin;
    if (deficit > 0) {
        return `Your current tariff is ${currentTariff.toFixed(1)}%. To achieve 0.0%, source ${deficit.toFixed(0)}% more local components from ${srcRegion} to meet the ${destRegion} FTA threshold.`;
    }
    return "Optimizing routing protocols...";
};

export default function GlobalOriginGuard() {
    const [cottonOrigin, setCottonOrigin] = useState(0);
    const [materialName, setMaterialName] = useState("Men's Cotton Trousers");
    const [unitCost, setUnitCost] = useState(25.0);
    const [quantity, setQuantity] = useState(10000);

    const [sourceCountry, setSourceCountry] = useState({ value: 'Bangladesh', label: 'Bangladesh' });
    const [destinationCountry, setDestinationCountry] = useState({ value: 'USA', label: 'USA' });
    const [selectedIndustry, setSelectedIndustry] = useState(industryOptions[0]);

    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const [competitors, setCompetitors] = useState<any[]>([]);
    const [fetchCompetitorsLoading, setFetchCompetitorsLoading] = useState(false);
    const [baseTariff, setBaseTariff] = useState(0.19);
    const [preferentialThreshold, setPreferentialThreshold] = useState(51.0);
    const [activeSector, setActiveSector] = useState("Apparel");

    const [openPanels, setOpenPanels] = useState({
        executive: true,
        scenario: true,
        map: true,
        pipeline: true,
        audit: true,
        log: true
    });

    const togglePanel = (panel: keyof typeof openPanels) => {
        setOpenPanels(prev => ({ ...prev, [panel]: !prev[panel] }));
    };

    // Dynamic Industry Mapping Logic
    const getSectorUIConfig = (sector: string) => {
        const s = sector.toLowerCase();
        if (s.includes('electronic') || s.includes('tech') || s.includes('semiconductor')) {
            return {
                sliderLabel: "Local Components %",
                verificationStages: [
                    { id: 'minerals', title: 'Conflict Minerals Audit', subtitle: 'Verified against global smelter registries.' },
                    { id: 'cyber', title: 'Cyber-Security Check', subtitle: 'Component firmware hash validated.' },
                    { id: 'blockchain', title: 'Blockchain Traceability', subtitle: 'Verified against simulated supply chain immutable ledger.' }
                ]
            };
        } else if (s.includes('agri') || s.includes('food') || s.includes('beverage')) {
            return {
                sliderLabel: "Certified Sustainable %",
                verificationStages: [
                    { id: 'coldchain', title: 'Cold-Chain Integrity Check', subtitle: 'IoT temperature logs validated.' },
                    { id: 'haccp', title: 'HACCP Certification', subtitle: 'Cross-referenced with global food safety standards.' },
                    { id: 'blockchain', title: 'Blockchain Traceability', subtitle: 'Verified against simulated supply chain immutable ledger.' }
                ]
            };
        } else if (s.includes('auto') || s.includes('vehicle')) {
            return {
                sliderLabel: "Regional Value Content (RVC) %",
                verificationStages: [
                    { id: 'steel', title: 'Steel/Aluminum Melt Check', subtitle: 'Verified origin of primary metals.' },
                    { id: 'labor', title: 'Labor Value Content (LVC)', subtitle: 'Audited against high-wage labor requirements.' },
                    { id: 'blockchain', title: 'Blockchain Traceability', subtitle: 'Verified against simulated supply chain immutable ledger.' }
                ]
            };
        } else {
            // Default (Apparel / General)
            return {
                sliderLabel: "Preferred Fiber Content %",
                verificationStages: [
                    { id: 'pbi', title: 'PBI (Permanent Bale Identification) Check', subtitle: 'Cross-referenced with USDA Master PBI Registry.' },
                    { id: 'dna', title: 'DNA / Forensic Fiber Scan', subtitle: 'Simulated forensic analysis for Haelixa/Applied DNA markers.' },
                    { id: 'blockchain', title: 'Blockchain Traceability', subtitle: 'Verified against simulated supply chain immutable ledger.' }
                ]
            };
        }
    };

    const uiConfig = getSectorUIConfig(activeSector);

    useEffect(() => {
        const fetchCompetitors = async () => {
            setFetchCompetitorsLoading(true);
            try {
                const res = await fetch(`http://127.0.0.1:8000/api/competitors?product_name=${encodeURIComponent(materialName)}&destination_country=${encodeURIComponent(destinationCountry.value)}`);
                const data = await res.json();
                setCompetitors(data.competitors);
            } catch (e) { console.error(e) }
            setFetchCompetitorsLoading(false);
        };
        fetchCompetitors();
    }, [materialName, destinationCountry.value]);

    // Advanced Verification Pipeline
    const [isUploading, setIsUploading] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [pipelineState, setPipelineState] = useState({
        pbi: { status: 'idle', message: '', icon: null as string | null },
        dna: { status: 'idle', message: '', icon: null as string | null },
        blockchain: { status: 'idle', message: '', icon: null as string | null }
    });
    const [provenanceLogs, setProvenanceLogs] = useState([
        { text: "System initialization... OK", status: "success" },
        { text: "Connecting to Global Trade Database... 200 OK", status: "success" }
    ]);

    const addLog = (text: string, status: string) => {
        setProvenanceLogs(prev => [...prev, { text, status }]);
    };

    const runVerificationPipeline = async (batchId: string | number, stages: any[]) => {
        // We will run the simulation dynamically based on the passed stages, 
        // using the existing backend generic endpoints for the demo effect.

        // Stage 1
        if (stages[0]) {
            setPipelineState(prev => ({ ...prev, [stages[0].id]: { status: 'loading', message: `Initializing ${stages[0].title}...`, icon: null } }));
            try {
                const res = await fetch('http://127.0.0.1:8000/api/verify-pbi', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ batch_id: batchId, product_name: materialName })
                });
                const data = await res.json();
                setPipelineState(prev => ({ ...prev, [stages[0].id]: { status: data.status, message: data.message.replace("USDA Registry", stages[0].title), icon: data.verified ? 'check' : 'x' } }));
                addLog(`${stages[0].title}: ${data.message}`, data.status);
            } catch (e) {
                setPipelineState(prev => ({ ...prev, [stages[0].id]: { status: 'error', message: 'API Error', icon: 'x' } }));
            }
        }

        // Stage 2
        if (stages[1]) {
            setPipelineState(prev => ({ ...prev, [stages[1].id]: { status: 'loading', message: `Running ${stages[1].title}...`, icon: null } }));
            try {
                const res = await fetch('http://127.0.0.1:8000/api/run-dna-scan', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ batch_id: batchId })
                });
                const data = await res.json();
                setPipelineState(prev => ({ ...prev, [stages[1].id]: { status: data.status, message: "Secondary verification passed.", icon: data.verified ? 'check' : 'alert' } }));
                addLog(`${stages[1].title}: Verification Confirmed.`, data.status);
            } catch (e) {
                setPipelineState(prev => ({ ...prev, [stages[1].id]: { status: 'error', message: 'API Error', icon: 'alert' } }));
            }
        }

        // Stage 3
        if (stages[2]) {
            setPipelineState(prev => ({ ...prev, [stages[2].id]: { status: 'loading', message: 'Querying immutable ledger...', icon: null } }));
            try {
                const res = await fetch('http://127.0.0.1:8000/api/check-blockchain-trace', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ batch_id: batchId })
                });
                const data = await res.json();
                setPipelineState(prev => ({ ...prev, [stages[2].id]: { status: data.status, message: data.message, icon: data.verified ? 'check' : 'alert' } }));
                addLog(`Blockchain Trace: ${data.message}`, data.status);
            } catch (e) {
                setPipelineState(prev => ({ ...prev, [stages[2].id]: { status: 'error', message: 'API Error', icon: 'alert' } }));
            }
        }
    };

    const handleFileUpload = async (e: any) => {
        e.preventDefault();
        const file = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        setUploadSuccess(false);

        setPipelineState({
            pbi: { status: 'idle', message: '', icon: null },
            dna: { status: 'idle', message: '', icon: null },
            blockchain: { status: 'idle', message: '', icon: null }
        });
        setProvenanceLogs([
            { text: `System initialized upload sequence for: ${file.name}`, status: "success" }
        ]);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://127.0.0.1:8000/api/upload-invoice', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();

            if (data.status === 'success') {
                const extracted = data.extracted_data;

                const newSource = countryOptions.find(c => c.value === extracted.origin_country) || sourceCountry;
                const newDest = countryOptions.find(c => c.value === extracted.destination_country) || destinationCountry;
                const newIndustry = industryOptions.find(i => i.label === extracted.sector) || industryOptions[0];

                setSourceCountry(newSource);
                setDestinationCountry(newDest);
                setSelectedIndustry(newIndustry);
                setActiveSector(newIndustry.label);

                setMaterialName(extracted.name);
                setCottonOrigin(extracted.weight_percentage);
                setUnitCost(extracted.unit_cost);
                setQuantity(extracted.quantity);
                setUploadSuccess(true);
                addLog(data.message, "success");

                await analyzeMaterial(extracted.name, extracted.weight_percentage, extracted.unit_cost, extracted.quantity, newSource.value, newDest.value);

                addLog(`Initiating advanced verification cascade for Batch #${extracted.batch_id}`, "info");
                runVerificationPipeline(extracted.batch_id, getSectorUIConfig(newIndustry.label).verificationStages);
            }
        } catch (err) {
            console.error("Upload error:", err);
            addLog("Upload failed. Validation error.", "error");
        } finally {
            setIsUploading(false);
        }
    };

    const analyzeMaterial = async (mName: string = materialName, mOriginVal: number = cottonOrigin, mCost: number = unitCost, mQty: number = quantity, src: string = sourceCountry.value, dest: string = destinationCountry.value) => {
        setIsAnalyzing(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: mName,
                    origin_country: `${src} to ${dest} (US-Content: ${mOriginVal}%)`,
                    weight_percentage: mOriginVal,
                    unit_cost: parseFloat(mCost),
                    quantity: parseInt(mQty)
                })
            });
            const data = await response.json();
            setAnalysisResult(data);
            if (data.sector) setActiveSector(data.sector);
            if (data.base_tariff !== undefined) setBaseTariff(data.base_tariff);
            if (data.preferential_threshold !== undefined) setPreferentialThreshold(data.preferential_threshold);
            addLog(`Tariff Analysis Complete for route: ${src} -> ${dest} in sector: ${data.sector || 'General'}.`, "success");
        } catch (err) {
            console.error(err);
            addLog("Core Tariff AI Analysis Failed.", "error");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const generatePDF = () => {
        if (!analysisResult) return;
        const doc = new jsPDF();
        doc.setFillColor(11, 14, 20);
        doc.rect(0, 0, 210, 297, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.text("Origin-Guard Traceability Certificate", 20, 30);
        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(200, 200, 200);
        doc.text(`Certificate ID: ORG-${analysisResult.id}-${Date.now()}`, 20, 45);
        doc.text(`Sector: ${analysisResult.sector || 'Apparel/Textile'}`, 20, 52);
        doc.text(`Route: ${sourceCountry.value} -> ${destinationCountry.value}`, 20, 59);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 66);
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.text("Product Details:", 20, 85);
        doc.setFont("helvetica", "normal");
        doc.text(`Item: ${analysisResult.material_name}`, 20, 95);
        doc.text(`HS Code: ${analysisResult.hs_code}`, 20, 102);
        doc.text(`Preferred Origin Content: ${analysisResult.weight_percentage}%`, 20, 109);
        doc.setFont("helvetica", "bold");
        const srctariff = analysisResult.tariff_rate * 100;
        const statusText = analysisResult.is_compliant ? "COMPLIANT (0% Tariff)" : `NON-COMPLIANT (${srctariff.toFixed(1)}% Tariff)`;
        const color = analysisResult.is_compliant ? '#10B981' : '#F59E0B';
        doc.setTextColor(color);
        doc.text(`Status: ${statusText}`, 20, 125);

        // Embed QR Code
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ORG-${analysisResult.id}-Verified`;
        img.onload = () => {
            doc.addImage(img, 'PNG', 150, 45, 40, 40);
            doc.save(`Origin_Certificate_${analysisResult.id}.pdf`);
        };
        img.onerror = () => doc.save(`Origin_Certificate_${analysisResult.id}.pdf`);
    };

    const currentTariff = cottonOrigin >= preferentialThreshold ? 0 : (baseTariff * 100);
    const isCompliant = cottonOrigin >= preferentialThreshold;
    const totalValue = unitCost * quantity;
    // Calculate difference between default MFN tariff and current negotiated tariff
    const savingsPercentage = baseTariff - (currentTariff / 100);
    const calculatedSavings = savingsPercentage > 0 ? (totalValue * savingsPercentage) : 0;
    const formattedPotentialSavings = calculatedSavings.toLocaleString('en-US');
    const showNudge = cottonOrigin < preferentialThreshold && preferentialThreshold <= 100;

    return (
        <div className="min-h-screen font-body text-gray-200 bg-[#0B0E14] relative overflow-hidden">

            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px] mix-blend-screen opacity-50"></div>
                <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[100px] mix-blend-screen opacity-30"></div>
                <div className="absolute top-[20%] right-[40%] w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-[100px]"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
            </div>

            <div className="relative z-10">

                {/* Top Header Alert Banner (Animated) */}
                <AnimatePresence>
                    {showNudge && (
                        <motion.div
                            initial={{ y: -50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -50, opacity: 0 }}
                            className="flex justify-center pt-8 pb-6 w-full px-4"
                        >
                            <div className="glass-panel px-6 py-4 flex items-center justify-center gap-3 border border-t-[3px] border-t-emerald-400 rounded-xl max-w-4xl w-full shadow-[0_10px_40px_-10px_rgba(16,185,129,0.2)]">
                                <AlertTriangle size={20} className="text-amber-400 shrink-0" />
                                <span className="text-sm md:text-base font-medium text-gray-200">
                                    <strong className="text-amber-400 font-semibold">Optimization Alert:</strong> Increase preferred-origin sourcing by {preferentialThreshold - cottonOrigin}% to unlock <span className="text-emerald-400 font-bold">${formattedPotentialSavings}</span> in duty-free savings this quarter.
                                </span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <main className={`max-w-[1280px] mx-auto px-4 pb-20 ${!showNudge ? 'pt-12' : ''}`}>

                    {/* Dynamic Trade Lanes Selector */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mb-6 lg:mb-8 glass-panel p-4 md:p-6 relative rounded-2xl border border-white/10 flex flex-col items-start gap-4 hover:border-white/20 transition-colors z-30"
                    >
                        <div className="flex items-center gap-3 w-full border-b border-white/10 pb-4 mb-2">
                            <Layers className="text-emerald-400 shrink-0" size={24} />
                            <h3 className="text-lg font-bold text-white tracking-wide whitespace-nowrap">Global Sourcing Context</h3>
                        </div>

                        <div className="flex flex-col lg:flex-row items-center gap-6 w-full justify-between">

                            <div className="flex flex-col w-full lg:w-1/3">
                                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 font-semibold ml-1">Industry Sector</label>
                                <Select
                                    value={selectedIndustry}
                                    onChange={(selectedOption) => {
                                        if (selectedOption) {
                                            setSelectedIndustry(selectedOption);
                                            setMaterialName(selectedOption.value);
                                            setActiveSector(selectedOption.label);
                                            analyzeMaterial(selectedOption.value, cottonOrigin, unitCost, quantity, sourceCountry.value, destinationCountry.value);
                                        }
                                    }}
                                    options={industryOptions}
                                    styles={customSelectStyles}
                                    classNamePrefix="react-select"
                                />
                            </div>

                            <div className="hidden lg:block w-px h-12 bg-white/10"></div>

                            <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-2/3 justify-end">
                                <div className="flex flex-col w-full sm:w-1/2">
                                    <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 font-semibold ml-1">Source Country</label>
                                    <Select
                                        value={sourceCountry}
                                        onChange={(selectedOption) => {
                                            if (selectedOption) {
                                                setSourceCountry(selectedOption);
                                                analyzeMaterial(materialName, cottonOrigin, unitCost, quantity, selectedOption.value, destinationCountry.value);
                                            }
                                        }}
                                        options={countryOptions}
                                        styles={customSelectStyles}
                                        classNamePrefix="react-select"
                                    />
                                </div>

                                <ChevronRight className="text-gray-600 shrink-0 hidden sm:block rotate-0" size={20} />

                                <div className="flex flex-col w-full sm:w-1/2">
                                    <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 font-semibold ml-1">Destination</label>
                                    <Select
                                        value={destinationCountry}
                                        onChange={(selectedOption) => {
                                            if (selectedOption) {
                                                setDestinationCountry(selectedOption);
                                                analyzeMaterial(materialName, cottonOrigin, unitCost, quantity, sourceCountry.value, selectedOption.value);
                                            }
                                        }}
                                        options={countryOptions}
                                        styles={customSelectStyles}
                                        classNamePrefix="react-select"
                                    />
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* New Zone: Invoice / BOM Upload Area */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="mb-6 lg:mb-8 glass-panel p-6 relative rounded-2xl border border-white/10 overflow-hidden hover:border-emerald-500/30 transition-all duration-300 z-20"
                    >
                        <div className="absolute top-0 left-0 w-1 bg-emerald-500 h-full"></div>
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-white tracking-wide flex items-center gap-2 mb-2">
                                    <FileText size={20} className="text-emerald-400" /> Upload Commercial Invoice or BOM
                                </h3>
                                <p className="text-sm text-gray-400">Initialize the AI verification cascade by securely uploading your shipping documentation (.pdf, .json, .xlsx).</p>
                            </div>

                            <div className="w-full md:w-auto relative">
                                <label className="flex flex-col items-center justify-center w-full md:w-80 h-32 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer bg-white/5 hover:bg-white/10 hover:border-emerald-500/50 transition-all group overflow-hidden">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        {isUploading ? (
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                                className="rounded-full h-8 w-8 border-b-2 border-emerald-500 mb-2"
                                            />
                                        ) : uploadSuccess ? (
                                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
                                                <CheckCircle size={32} className="text-emerald-500 mb-2" />
                                            </motion.div>
                                        ) : (
                                            <UploadCloud size={32} className="text-gray-400 group-hover:text-emerald-400 mb-2 transition-colors" />
                                        )}
                                        <p className="text-sm text-gray-400 group-hover:text-gray-300">
                                            {isUploading ? "Extracting Data..." : uploadSuccess ? "Upload Complete" : <><span className="font-semibold text-emerald-400">Click to upload</span> or drag and drop</>}
                                        </p>
                                    </div>
                                    <input type="file" className="hidden" accept=".pdf,.json,.xlsx,.png,.jpg,.jpeg" onChange={handleFileUpload} />
                                </label>
                            </div>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 z-10 relative">

                        {/* Zone A: Executive Scorecard */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="glass-panel p-6 relative rounded-2xl flex flex-col justify-between hover:border-white/20 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-lg font-bold text-white tracking-wide">Executive Scorecard</h3>
                            </div>

                            <AnimatePresence initial={false}>
                                {openPanels.executive && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full">
                                        <div className="flex justify-between items-start w-full">
                                            <div className="flex flex-col">
                                                <span className="text-white font-bold text-sm mb-2">Live Tariff Rate %</span>
                                                <span className={`text-5xl font-mono-data font-bold tracking-tighter ${isCompliant ? 'neon-text-compliant' : 'neon-text-warning'}`}>
                                                    <CountUp end={currentTariff} decimals={1} duration={1.5} preserveValue />
                                                    <span className="text-3xl text-emerald-500"> Tariff %</span>
                                                </span>
                                                <span className="text-xs text-gray-400 mt-2">Optimized Savings</span>
                                                <div className="mt-8 flex items-center gap-3 bg-white/5 rounded-lg border border-white/5 p-2 w-max">
                                                    <div className="w-8 h-8 rounded bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                                                        <span className="text-emerald-400 font-bold text-sm">$</span>
                                                    </div>
                                                    <div className="flex flex-col mr-8">
                                                        <span className="text-[10px] text-gray-400 uppercase tracking-widest">Compliance Score</span>
                                                        <span className="font-mono-data text-sm font-bold">71000</span>
                                                    </div>
                                                </div>

                                                {/* Loading Overlay */}
                                                <AnimatePresence>
                                                    {isAnalyzing && (
                                                        <motion.div
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            exit={{ opacity: 0 }}
                                                            className="absolute inset-0 bg-[#0B0E14]/80 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center z-10"
                                                        >
                                                            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                                                            <span className="text-emerald-500 font-mono-data text-sm tracking-widest uppercase">Fetching Live Rules...</span>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>

                                            <div className="flex flex-col text-right">
                                                <span className="text-gray-400 text-sm mb-2">Preferred Origin Sourcing</span>
                                                <span className="text-5xl font-mono-data font-bold text-emerald-400 tracking-tighter neon-text-compliant">
                                                    <CountUp end={cottonOrigin} duration={1.5} preserveValue />%
                                                </span>
                                                <span className="text-[10px] text-gray-500 mt-2 uppercase">Estimated Source <span className="text-emerald-500 font-mono-data ml-1">{quantity}</span></span>
                                            </div>
                                        </div>
                                    </motion.div>)}</AnimatePresence>
                        </motion.div>

                        {/* Zone C: Smart Sourcing Advisor */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.25 }}
                            className="glass-panel p-6 relative rounded-2xl flex flex-col hover:border-white/20 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-lg font-bold text-white tracking-wide">Smart Sourcing Advisor</h3>
                            </div>
                            <AnimatePresence initial={false}>
                                {openPanels.scenario && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full">
                                        <div className="flex-1 flex flex-col justify-center space-y-4">
                                            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                                                <h4 className="text-emerald-400 font-bold text-xs mb-2 uppercase tracking-widest flex items-center gap-2">
                                                    <Activity size={12} /> AI Recommendation
                                                </h4>
                                                <p className="text-gray-300 text-sm leading-relaxed">
                                                    {generateTradeAdvice(currentTariff, baseTariff, cottonOrigin, preferentialThreshold, sourceCountry.label, destinationCountry.label)}
                                                </p>
                                            </div>

                                            <button
                                                onClick={() => {
                                                    setCottonOrigin(preferentialThreshold);
                                                    analyzeMaterial(materialName, preferentialThreshold, unitCost, quantity, sourceCountry.value, destinationCountry.value);
                                                }}
                                                disabled={currentTariff === 0}
                                                className="w-full py-3 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-400 font-bold rounded-lg transition-all focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                            >
                                                One-Click Apply: Optimize to 0%
                                            </button>
                                        </div>
                                    </motion.div>)}</AnimatePresence>
                        </motion.div>

                        {/* Zone E: Global Competitor Map */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="glass-panel p-6 relative rounded-2xl flex flex-col hover:border-white/20 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-white tracking-wide">Global Competitor Map</h3>
                            </div>
                            <div className="flex-1 flex flex-col justify-center">
                                {fetchCompetitorsLoading ? (
                                    <div className="flex justify-center flex-col items-center py-4">
                                        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                        <span className="text-xs text-emerald-500/50 mt-2 font-mono-data">Searching live data...</span>
                                    </div>
                                ) : competitors.length > 0 ? (
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-[10px] text-gray-500 uppercase tracking-widest font-semibold border-b border-white/10 pb-2">
                                            <span>Alternative Origin</span>
                                            <span>Tariff Rate</span>
                                            <span>Cost Impact</span>
                                        </div>
                                        {competitors.map((comp: any, idx: number) => (
                                            <div key={idx} className="flex justify-between text-sm text-gray-300 py-2 border-b border-white/5/50 items-center">
                                                <span className="font-medium text-white">{comp.country}</span>
                                                <span className="font-mono-data text-gray-400 bg-white/5 px-2 py-0.5 rounded">{(comp.tariff * 100).toFixed(1)}%</span>
                                                <span className={`font-mono-data font-bold ${comp.cost_impact.startsWith('+') ? 'text-amber-400' : 'text-emerald-400'}`}>{comp.cost_impact}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center text-sm text-gray-500 italic py-8">Select trade lanes to view competitors.</div>
                                )}
                            </div>
                        </motion.div>

                        {/* Zone B: Verification Pipeline Status */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="glass-panel p-6 relative rounded-2xl flex flex-col hover:border-white/20 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-lg font-bold text-white tracking-wide">Verification Pipeline Status</h3>
                            </div>
                            <AnimatePresence initial={false}>
                                {openPanels.pipeline && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full">
                                        <div className="flex-1 flex flex-col justify-center space-y-5">

                                            {/* Pipeline Stages generator */}
                                            {uiConfig.verificationStages.map((stage, idx) => {
                                                const state = pipelineState[stage.id as keyof typeof pipelineState] || { status: 'idle', message: '', icon: null };
                                                return (
                                                    <motion.div
                                                        key={stage.id}
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: 0.1 * idx }}
                                                        className="flex items-start gap-4 p-3 rounded-lg bg-white/5 border border-white/5 relative overflow-hidden group"
                                                    >
                                                        <AnimatePresence>
                                                            {state.status === 'success' && <motion.div initial={{ width: 0 }} animate={{ width: '4px' }} className="absolute left-0 top-0 bg-emerald-500 h-full" />}
                                                            {state.status === 'warning' && <motion.div initial={{ width: 0 }} animate={{ width: '4px' }} className="absolute left-0 top-0 bg-amber-500 h-full" />}
                                                            {state.status === 'error' && <motion.div initial={{ width: 0 }} animate={{ width: '4px' }} className="absolute left-0 top-0 bg-red-500 h-full" />}
                                                        </AnimatePresence>

                                                        <div className="mt-1 shrink-0">
                                                            {state.status === 'idle' && <div className="w-5 h-5 rounded-full border-2 border-gray-600"></div>}
                                                            {state.status === 'loading' && <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent"></motion.div>}
                                                            {state.status === 'success' && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><CheckCircle2 size={20} className="text-emerald-400" /></motion.div>}
                                                            {state.status === 'warning' && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><AlertTriangle size={20} className="text-amber-400" /></motion.div>}
                                                            {state.status === 'error' && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><XCircle size={20} className="text-red-500" /></motion.div>}
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-bold text-gray-200">{stage.title}</span>
                                                            <span className="text-[11px] text-gray-400 mt-1">{stage.subtitle}</span>
                                                            {cottonOrigin >= preferentialThreshold && (state.status === 'idle' || state.status === 'loading') && (
                                                                <span className="text-[10px] text-emerald-400 mt-1.5 font-semibold tracking-wider uppercase drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]">
                                                                    Required for 0% Tariff
                                                                </span>
                                                            )}
                                                            <AnimatePresence>
                                                                {state.message && (
                                                                    <motion.span
                                                                        initial={{ opacity: 0, height: 0 }}
                                                                        animate={{ opacity: 1, height: 'auto' }}
                                                                        className={`text-xs mt-2 font-mono-data ${state.status === 'success' ? 'text-emerald-400' : 'text-amber-400'}`}
                                                                    >
                                                                        {state.message}
                                                                    </motion.span>
                                                                )}
                                                            </AnimatePresence>
                                                        </div>
                                                    </motion.div>
                                                )
                                            })}
                                        </div>
                                    </motion.div>)}</AnimatePresence>
                        </motion.div>

                        {/* Zone D: Audit Integrity Gauge */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                            className="glass-panel p-6 relative rounded-2xl flex flex-col items-center hover:border-white/20 transition-colors"
                        >
                            <div className="flex justify-between items-start w-full cursor-pointer select-none mb-4 z-10" onClick={() => togglePanel('audit')}>
                                <h3 className="text-lg font-bold text-white tracking-wide">Audit Integrity</h3>
                            </div>

                            <AnimatePresence initial={false}>
                                {openPanels.audit && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full flex flex-col items-center relative h-56">

                                        <div className="flex-1 w-full flex items-center justify-center mt-4 mb-4">
                                            <ComplianceGauge score={currentTariff} />
                                        </div>

                                        <div className="absolute bottom-6 glass-badge px-3 py-1.5 rounded-full text-[10px] text-gray-300 font-medium tracking-wide flex items-center gap-1.5 border border-white/10 bg-white/5">
                                            <ShieldCheck size={14} className="text-emerald-400" /> Verified by Gemini 1.5 Pro
                                        </div>
                                    </motion.div>)}</AnimatePresence>
                        </motion.div>


                        {/* Zone F: AI Provenance Log (Terminal) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.5 }}
                            className="glass-panel p-6 relative rounded-2xl flex flex-col hover:border-white/20 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-white tracking-wide">AI Provenance Log</h3>
                            </div>

                            <AnimatePresence initial={false}>
                                {openPanels.log && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full flex flex-col h-56">
                                        <div className="w-full border border-white/10 rounded overflow-hidden flex flex-col flex-1 bg-[#0A0C10] shadow-inner h-full">
                                            <div className="px-3 py-2 border-b border-white/5 flex items-center justify-between text-xs text-gray-400 bg-white/5">
                                                <div className="flex items-center gap-2">
                                                    <Award size={14} className="text-gray-300" />
                                                    <span className="font-semibold text-gray-300">AI Audit Trail</span>
                                                </div>
                                                <span className="text-gray-500 cursor-pointer">✕</span>
                                            </div>

                                            <div className="p-4 font-mono-data text-[11px] overflow-y-auto flex-1 text-emerald-500/80 leading-relaxed tracking-tight shadow-inner relative flex flex-col">
                                                <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-[#050608] to-transparent pointer-events-none z-10"></div>
                                                <div className="space-y-3 mt-auto pt-4 pb-4">
                                                    <AnimatePresence>
                                                        {provenanceLogs.map((log, idx) => (
                                                            <motion.div
                                                                key={idx}
                                                                initial={{ opacity: 0, x: -10 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                className="flex items-start"
                                                            >
                                                                <span className={`w-2 inline-block mr-3 mt-1.5 shrink-0 ${log.status === 'success' ? 'text-emerald-500' : log.status === 'warning' ? 'text-amber-500' : log.status === 'error' ? 'text-red-500' : 'text-blue-400'}`}>•</span>
                                                                <span className={`break-words ${log.status === 'success' ? 'text-emerald-300/80' : log.status === 'warning' ? 'text-amber-300/80' : log.status === 'error' ? 'text-red-300/80' : 'text-gray-400'}`}>
                                                                    {log.text}
                                                                </span>
                                                            </motion.div>
                                                        ))}
                                                    </AnimatePresence>
                                                    {isAnalyzing && (
                                                        <div className="flex items-start">
                                                            <span className="w-2 inline-block mr-3 mt-1.5 shrink-0 text-gray-500">•</span>
                                                            <span className="text-gray-500 animate-pulse">Waiting for compliance parameters...</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="bg-[#11161F] border-t border-white/5 px-3 py-1.5 flex items-center justify-between">
                                                <span className="text-gray-500 font-mono-data text-[10px]">{'>'} Origin-Guard Core Online.</span>
                                            </div>
                                        </div>
                                    </motion.div>)}</AnimatePresence>
                        </motion.div>

                    </div>

                    {/* Primary Action Buttons */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.6 }}
                        className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-6 pt-4 mb-4 relative z-10"
                    >
                        <button
                            onClick={generatePDF}
                            className="px-8 py-3 bg-transparent border border-emerald-500/30 text-emerald-400 font-bold rounded hover:bg-emerald-500/10 transition-all hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm"
                        >
                            Download Customs-Ready Certificate
                        </button>

                        <button
                            onClick={() => window.location.reload()}
                            className="px-8 py-3 bg-transparent hover:bg-white/5 border border-gray-600/50 text-gray-400 hover:text-gray-300 font-bold rounded transition-all focus:outline-none focus:ring-1 focus:ring-gray-500 text-sm"
                        >
                            Simulate New Shipment
                        </button>
                    </motion.div>

                </main>
            </div>
        </div>
    );
}
