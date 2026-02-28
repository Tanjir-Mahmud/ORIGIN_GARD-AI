import sys
import re

with open('src/GlobalOriginGuard.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Remove the state variables for openPanels
state_code = """    const [openPanels, setOpenPanels] = useState({
        executive: true,
        scenario: true,
        map: true,
        pipeline: true,
        audit: true,
        log: true
    });

    const togglePanel = (panel: keyof typeof openPanels) => {
        setOpenPanels(prev => ({ ...prev, [panel]: !prev[panel] }));
    };"""
text = text.replace(state_code, "")

# 2. Executive Scorecard
text = text.replace(
'''                            <div className="flex justify-between items-start mb-6 cursor-pointer select-none" onClick={() => togglePanel('executive')}>
                                <h3 className="text-lg font-bold text-white tracking-wide">Executive Scorecard</h3>
                                <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                    <ChevronRight size={14} className={`text-gray-400 transition-transform duration-300 ${openPanels.executive ? 'rotate-90' : 'rotate-0'}`} />
                                </div>
                            </div>

                            <AnimatePresence initial={false}>
                                {openPanels.executive && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full">
                                        <div className="flex justify-between items-start w-full">''',
'''                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-lg font-bold text-white tracking-wide">Executive Scorecard</h3>
                            </div>

                            <div className="flex justify-between items-start w-full">'''
)

text = text.replace(
'''                                        </div>
                                    </div>
                            </motion.div>)}</AnimatePresence>
                </motion.div>

                {/* Zone C: Scenario Bench */}''',
'''                                        </div>
                                    </div>
                        </motion.div>

                {/* Zone C: Scenario Bench */}'''
)

# 3. Scenario Bench
text = text.replace(
'''                            <div className="flex justify-between items-start mb-6 cursor-pointer select-none" onClick={() => togglePanel('scenario')}>
                                <h3 className="text-lg font-bold text-white tracking-wide">Interactive Scenario Bench</h3>
                                <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                    <ChevronRight size={14} className={`text-gray-400 transition-transform duration-300 ${openPanels.scenario ? 'rotate-90' : 'rotate-0'}`} />
                                </div>
                            </div>
                            <AnimatePresence initial={false}>
                                {openPanels.scenario && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full">
                                        <div className="flex-1 flex flex-col justify-center space-y-6">''',
'''                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-lg font-bold text-white tracking-wide">Interactive Scenario Bench</h3>
                            </div>

                            <div className="flex-1 flex flex-col justify-center space-y-6">'''
)

text = text.replace(
'''                                            <p className="text-xs text-gray-500 leading-relaxed italic">
                                                Adjusting sourcing components triggers real-time optimization against live You.com rules.
                                            </p>
                                        </div>
                                    </motion.div>)}</AnimatePresence>
                        </motion.div>

                        {/* Zone E: Global Competitor Map */}''',
'''                                            <p className="text-xs text-gray-500 leading-relaxed italic">
                                                Adjusting sourcing components triggers real-time optimization against live You.com rules.
                                            </p>
                                        </div>
                        </motion.div>

                        {/* Zone E: Global Competitor Map */}'''
)

# 4. Global Competitor Map
text = text.replace(
'''                            <div className="flex justify-between items-start mb-4 cursor-pointer select-none" onClick={() => togglePanel('map')}>
                                <h3 className="text-lg font-bold text-white tracking-wide">Global Competitor Map</h3>
                                <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                    <ChevronRight size={14} className={`text-gray-400 transition-transform duration-300 ${openPanels.map ? 'rotate-90' : 'rotate-0'}`} />
                                </div>
                            </div>

                            <AnimatePresence initial={false}>
                                {openPanels.map && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full">
                                        <div className="w-full flex-1 flex flex-col pt-2">''',
'''                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-white tracking-wide">Global Competitor Map</h3>
                            </div>

                            <div className="w-full flex-1 flex flex-col pt-2">'''
)

text = text.replace(
'''                                            </div>
                                        )}
                                    </div>
                                </motion.div>)}</AnimatePresence>
                        </motion.div>

                        {/* Zone B: Verification Pipeline Status */}''',
'''                                            </div>
                                        )}
                                    </div>
                        </motion.div>

                        {/* Zone B: Verification Pipeline Status */}'''
)

# 5. Pipeline
text = text.replace(
'''                            <div className="flex justify-between items-start mb-6 cursor-pointer select-none" onClick={() => togglePanel('pipeline')}>
                                <h3 className="text-lg font-bold text-white tracking-wide">Verification Pipeline Status</h3>
                                <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                    <ChevronRight size={14} className={`text-gray-400 transition-transform duration-300 ${openPanels.pipeline ? 'rotate-90' : 'rotate-0'}`} />
                                </div>
                            </div>
                            <AnimatePresence initial={false}>
                                {openPanels.pipeline && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full">
                                        <div className="flex-1 flex flex-col justify-center space-y-5">''',
'''                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-lg font-bold text-white tracking-wide">Verification Pipeline Status</h3>
                            </div>
                            
                            <div className="flex-1 flex flex-col justify-center space-y-5">'''
)

text = text.replace(
'''                                            )
                                        })}
                                    </div>
                                </motion.div>)}</AnimatePresence>
                        </motion.div>

                        {/* Zone D: Audit Integrity Gauge */}''',
'''                                            )
                                        })}
                                    </div>
                        </motion.div>

                        {/* Zone D: Audit Integrity Gauge */}'''
)

# 6. Audit Integrity Gauge
text = text.replace(
'''                            <div className="flex justify-between items-start w-full cursor-pointer select-none mb-4 z-10" onClick={() => togglePanel('audit')}>
                                <h3 className="text-lg font-bold text-white tracking-wide">Audit Integrity</h3>
                                <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                    <ChevronRight size={14} className={`text-gray-400 transition-transform duration-300 ${openPanels.audit ? 'rotate-90' : 'rotate-0'}`} />
                                </div>
                            </div>

                            <AnimatePresence initial={false}>
                                {openPanels.audit && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full flex flex-col items-center relative h-56">

                                        <div className="flex-1 w-full flex items-center justify-center mt-4 mb-4">''',
'''                            <div className="flex justify-between items-start w-full absolute top-6 left-0 px-6 z-10">
                                <h3 className="text-lg font-bold text-white tracking-wide">Audit Integrity</h3>
                            </div>

                            <div className="flex-1 w-full flex items-center justify-center mt-12 mb-4">'''
)

text = text.replace(
'''                                        <div className="absolute bottom-6 glass-badge px-3 py-1.5 rounded-full text-[10px] text-gray-300 font-medium tracking-wide flex items-center gap-1.5 border border-white/10 bg-white/5">
                                            <ShieldCheck size={14} className="text-emerald-400" /> Verified by Gemini 1.5 Pro
                                        </div>
                                    </motion.div>)}</AnimatePresence>
                        </motion.div>


                        {/* Zone F: AI Provenance Log (Terminal) */}''',
'''                                <div className="absolute bottom-6 glass-badge px-3 py-1.5 rounded-full text-[10px] text-gray-300 font-medium tracking-wide flex items-center gap-1.5 border border-white/10 bg-white/5">
                                    <ShieldCheck size={14} className="text-emerald-400" /> Verified by Gemini 1.5 Pro
                                </div>
                        </motion.div>

                        {/* Zone F: AI Provenance Log (Terminal) */}'''
)

text = text.replace(
    'className="glass-panel p-6 relative rounded-2xl flex flex-col items-center hover:border-white/20 transition-colors"',
    'className="glass-panel p-6 relative rounded-2xl flex flex-col items-center hover:border-white/20 transition-colors h-72"'
)

# 7. AI Provenance Log
text = text.replace(
'''                            <div className="flex justify-between items-start mb-4 cursor-pointer select-none" onClick={() => togglePanel('log')}>
                                <h3 className="text-lg font-bold text-white tracking-wide">AI Provenance Log</h3>
                                <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                    <ChevronRight size={14} className={`text-gray-400 transition-transform duration-300 ${openPanels.log ? 'rotate-90' : 'rotate-0'}`} />
                                </div>
                            </div>

                            <AnimatePresence initial={false}>
                                {openPanels.log && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full flex flex-col h-56">
                                        <div className="w-full border border-white/10 rounded overflow-hidden flex flex-col flex-1 bg-[#0A0C10] shadow-inner h-full">''',
'''                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-white tracking-wide">AI Provenance Log</h3>
                            </div>

                            <div className="w-full border border-white/10 rounded overflow-hidden flex flex-col flex-1 bg-[#0A0C10] shadow-inner">'''
)

text = text.replace(
'''                                            <div className="bg-[#11161F] border-t border-white/5 px-3 py-1.5 flex items-center justify-between">
                                                <span className="text-gray-500 font-mono-data text-[10px]">{'>'} Origin-Guard Core Online.</span>
                                            </div>
                                        </div>
                                    </motion.div>)}</AnimatePresence>
                        </motion.div>

                    </div>''',
'''                                <div className="bg-[#11161F] border-t border-white/5 px-3 py-1.5 flex items-center justify-between">
                                    <span className="text-gray-500 font-mono-data text-[10px]">{'>'} Origin-Guard Core Online.</span>
                                </div>
                            </div>
                        </motion.div>

                    </div>'''
)

with open('patched2.tsx', 'w', encoding='utf-8') as f:
    f.write(text)

print("Unpatch generated successfully")
