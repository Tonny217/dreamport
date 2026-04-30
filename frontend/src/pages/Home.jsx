import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Banknote, ChevronRight, Shield, Globe, Zap, Briefcase } from 'lucide-react'
import { opportunityAPI } from '../services/api.js'
import { useSiteSettings } from '../hooks/useSiteSettings'

function Home({ user }) {
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('all')
  const { settings: siteSettings } = useSiteSettings()

  useEffect(() => { fetchOpportunities() }, [])

  const fetchOpportunities = async () => {
    try {
      setLoading(true)
      const { data } = await opportunityAPI.getAll({ limit: 6 })
      setOpportunities(data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const hero = siteSettings?.hero || {}
  const stats = siteSettings?.stats || {}
  const filteredOpps = activeCategory === 'all' ? opportunities : opportunities.filter(o => o.type === activeCategory)

  return (
    <div className="bg-white dark:bg-gray-950 transition-colors duration-500">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gray-950">
        <div className="absolute inset-0">
          {siteSettings?.heroBg ? (
            <img src={`http://localhost:5000${siteSettings.heroBg}`} alt="" className="w-full h-full object-cover opacity-40" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950/95 via-gray-950/80 to-gray-950/40" />
        </div>

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-purple-500/20 rounded-full blur-[120px]" />
          <div className="absolute top-1/2 -right-40 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-blue-500/15 rounded-full blur-[100px]" />
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-4 py-20 md:py-32">
          <div className="max-w-4xl mx-auto text-center">
            
            <div className="inline-flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-xs md:text-sm text-white/80 mb-6 md:mb-8">
              <span className="w-1.5 md:w-2 h-1.5 md:h-2 bg-green-400 rounded-full animate-pulse" />
              {hero.badgeText || '2 new opportunities this week'}
            </div>

            {/* Responsive headline */}
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-4 md:mb-6 px-1">
              {hero.headline || 'Work Abroad & Study Opportunities. Apply with Confidence'}
            </h1>

            <p className="text-sm sm:text-base md:text-xl text-white/50 mb-6 md:mb-10 max-w-2xl mx-auto px-2">
              {hero.subtext || 'We connect candidates from Tanzania to verified international jobs and scholarships worldwide.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10 md:mb-16">
              <Link to="/opportunities" className="bg-purple-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-2xl font-semibold hover:bg-purple-700 transition-all inline-flex items-center justify-center gap-2 shadow-xl shadow-purple-600/25 text-sm md:text-base">
                <Briefcase className="w-4 md:w-5 h-4 md:h-5" /> Explore Opportunities
              </Link>
              {!user && (
                <Link to="/register" className="border-2 border-white/30 text-white px-6 md:px-8 py-3 md:py-4 rounded-2xl font-semibold hover:bg-white/10 transition-all inline-flex items-center justify-center gap-2 backdrop-blur-sm text-sm md:text-base">
                  Get Started <ArrowRight className="w-4 md:w-5 h-4 md:h-5" />
                </Link>
              )}
            </div>

            <div className="flex justify-center gap-6 md:gap-12">
              <div className="text-center">
                <p className="text-2xl md:text-4xl font-bold text-white">{stats.placed || '800+'}</p>
                <p className="text-xs md:text-sm text-white/50 mt-1">Placed</p>
              </div>
              <div className="w-px bg-white/20" />
              <div className="text-center">
                <p className="text-2xl md:text-4xl font-bold text-white">{stats.countries || '15+'}</p>
                <p className="text-xs md:text-sm text-white/50 mt-1">Countries</p>
              </div>
              <div className="w-px bg-white/20" />
              <div className="text-center">
                <p className="text-2xl md:text-4xl font-bold text-white">{stats.scholarships || '70+'}</p>
                <p className="text-xs md:text-sm text-white/50 mt-1">Scholarships</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-white dark:bg-gray-900 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2 md:mb-4">Why DreamPort?</h2>
            <p className="text-sm md:text-lg text-gray-500 dark:text-gray-400">We make global opportunities accessible</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-8">
            {[
              { icon: Shield, title: 'Verified', desc: 'Every opportunity is manually verified for authenticity.', color: 'from-emerald-500 to-teal-500' },
              { icon: Zap, title: 'Fast Matching', desc: 'Smart algorithms match you with the perfect opportunities.', color: 'from-purple-500 to-violet-500' },
              { icon: Globe, title: 'Global Reach', desc: 'Access opportunities across 15+ countries with full support.', color: 'from-blue-500 to-cyan-500' },
            ].map((feature, i) => (
              <div key={i} className="group bg-gray-50 dark:bg-gray-800 rounded-2xl md:rounded-3xl p-6 md:p-8 hover:shadow-xl transition-all duration-300 text-center">
                <div className={`w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br ${feature.color} rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 md:w-8 h-6 md:h-8 text-white" />
                </div>
                <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2 md:mb-3">{feature.title}</h3>
                <p className="text-xs md:text-base text-gray-500 dark:text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Opportunities Section */}
      <section className="py-16 md:py-24 bg-gray-50 dark:bg-gray-950 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">Latest Opportunities</h2>
            <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">Handpicked for you</p>
          </div>

          <div className="flex justify-center gap-2 mb-6 md:mb-10 flex-wrap">
            {['all', 'job', 'scholarship', 'internship'].map(tab => (
              <button key={tab} onClick={() => setActiveCategory(tab)}
                className={`px-4 md:px-5 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-medium capitalize transition-all ${
                  activeCategory === tab ? 'bg-purple-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
                }`}>{tab}</button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 md:w-10 h-8 md:h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {filteredOpps.slice(0, 6).map((opp) => (
                <Link to={`/opportunities/${opp._id}`} key={opp._id}
                  className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 md:p-6 hover:shadow-xl transition-all duration-300"
                >
                  <span className={`inline-block px-2 md:px-3 py-1 rounded-full text-xs font-medium mb-3 md:mb-4 ${
                    opp.type === 'job' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                    opp.type === 'scholarship' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                  }`}>{opp.type === 'job' ? 'Job' : opp.type === 'scholarship' ? 'Scholarship' : 'Internship'}</span>
                  
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 md:mb-3 group-hover:text-purple-600 transition-colors line-clamp-2 text-sm md:text-base">{opp.title}</h3>
                  
                  <div className="space-y-1.5 md:space-y-2 text-xs md:text-sm text-gray-500 dark:text-gray-400 mb-3 md:mb-4">
                    <div className="flex items-center gap-2"><MapPin className="w-3.5 md:w-4 h-3.5 md:h-4" />{opp.country}</div>
                    <div className="flex items-center gap-2"><Banknote className="w-4 h-4" />{opp.salary}</div>
                  </div>
                  
                  <div className="pt-3 md:pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <span className="text-xs md:text-sm text-purple-600 font-medium">View Details</span>
                    <ChevronRight className="w-3.5 md:w-4 h-3.5 md:h-4 text-purple-600" />
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-8 md:mt-10">
            <Link to="/opportunities" className="text-purple-600 dark:text-purple-400 font-medium hover:text-purple-700 inline-flex items-center gap-1 text-sm md:text-base">
              View All Opportunities <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gray-950 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl md:text-5xl font-bold text-white mb-3 md:mb-4">
            {hero.ctaTitle || 'Start your journey today'}
          </h2>
          <p className="text-sm md:text-lg text-white/50 mb-6 md:mb-8">
            {hero.ctaSubtext || 'Join 700+ candidates already building their future abroad'}
          </p>
          <Link to={user ? "/opportunities" : "/register"}
            className="inline-flex items-center gap-2 bg-purple-600 text-white px-6 md:px-10 py-3 md:py-5 rounded-2xl font-bold text-base md:text-lg hover:bg-purple-700 transition-all shadow-2xl shadow-purple-600/25">
            {user ? 'Explore Opportunities' : 'Start Free Today'} <ArrowRight className="w-5 md:w-6 h-5 md:h-6" />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home