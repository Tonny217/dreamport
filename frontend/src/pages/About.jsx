import React from 'react'
import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { ArrowRight, Target, Eye, Heart, Globe, Mail, Phone, Users, Star, Quote } from 'lucide-react'

function About() {
  const { settings, loading } = useSiteSettings()
  const about = settings?.about || {}
  const team = settings?.team || []
  const hero = settings?.hero || {}
  const contact = settings?.contact || {}

  const testimonials = [
    {
      id: 1, name: 'Sarah Mwangi', role: 'Nursing Student in Canada',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
      text: 'DreamPort helped me secure a scholarship to study nursing in Canada. The process was smooth and the team was incredibly supportive throughout my journey.',
      rating: 5
    },
    {
      id: 2, name: 'James Ochieng', role: 'Software Engineer in UK',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      text: 'I landed my dream job as a software developer in London within 3 months of registering. The platform is brilliant!',
      rating: 5
    },
    {
      id: 3, name: 'Amina Hassan', role: 'Researcher in Germany',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
      text: 'The scholarship application guidance was exceptional. I am now pursuing my PhD in Berlin thanks to DreamPort.',
      rating: 5
    },
    {
      id: 4, name: 'David Byamungu', role: 'Agricultural Specialist in Denmark',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
      text: 'Found an amazing opportunity in Denmark through DreamPort. The visa guidance made everything seamless.',
      rating: 4
    },
    {
      id: 5, name: 'Grace Kimaro', role: 'Hotel Manager in Dubai',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
      text: 'DreamPort connected me with a top hotel in Dubai. The support team helped me every step of the way.',
      rating: 5
    },
    {
      id: 6, name: 'Erick Thomas', role: 'IT Specialist in Malaysia',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      text: 'The platform made it easy to find IT opportunities abroad. I secured a position in Malaysia within weeks.',
      rating: 4
    }
  ]

  if (loading) {
    return (
      <div className="flex justify-center py-32 bg-white dark:bg-gray-950">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24">
        
        {/* ====== HERO ====== */}
        <section className="text-center mb-12 md:mb-16">
          <span className="text-xs font-semibold tracking-[4px] text-gray-500 dark:text-gray-400 uppercase">About Us</span>
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mt-3 mb-4 leading-tight px-2">
            The dream team of<br />global opportunities.
          </h1>
          <p className="text-sm md:text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto px-2">
            We connect talented individuals with verified jobs, scholarships and internships worldwide.
          </p>
        </section>

        {/* ====== MISSION & VALUES - TOP ====== */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 max-w-5xl mx-auto mb-16 md:mb-20">
          {[
            { icon: Target, title: 'Our Mission', desc: about.mission ? about.mission.substring(0, 100) + '...' : 'Bridging talent and global opportunities.', color: 'from-purple-500 to-violet-600' },
            { icon: Eye, title: 'Transparency', desc: 'Clear processes with no hidden requirements or fees.', color: 'from-blue-500 to-cyan-600' },
            { icon: Heart, title: 'Commitment', desc: 'Dedicated support throughout your application journey.', color: 'from-emerald-500 to-teal-600' },
            { icon: Globe, title: 'Global Reach', desc: 'Connecting talent to opportunities across 15+ countries.', color: 'from-amber-500 to-orange-600' },
          ].map((value, i) => (
            <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5 md:p-7 text-center hover:shadow-lg transition-all group">
              <div className={`w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br ${value.color} rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-5 group-hover:scale-110 transition-transform`}>
                <value.icon className="w-6 md:w-7 h-6 md:h-7 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm md:text-base mb-1.5 md:mb-2">{value.title}</h3>
              <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{value.desc}</p>
            </div>
          ))}
        </section>

        {/* ====== MEET THE TEAM ====== */}
        <section className="mb-16 md:mb-20">
          <div className="text-center mb-8 md:mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Meet Our Team</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">The dedicated professionals behind DreamPort</p>
          </div>
          
          {team.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-6 md:gap-8 max-w-5xl mx-auto">
              {team.map((member, index) => (
                <div key={index} className="group text-center w-[140px] sm:w-[160px] md:w-[180px]">
                  <div className="w-[120px] h-[120px] sm:w-[140px] sm:h-[140px] md:w-[160px] md:h-[160px] rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 mb-3 md:mb-4 mx-auto ring-4 ring-transparent group-hover:ring-purple-200 dark:group-hover:ring-purple-800 transition-all duration-300">
                    {member.photo ? (
                      <img src={`http://localhost:5000${member.photo}`} alt={member.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-purple-100 dark:bg-purple-900/30">
                        <span className="text-2xl md:text-3xl font-bold text-purple-600 dark:text-purple-400">
                          {(member.name || 'T')[0].toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-xs sm:text-sm">{member.name || 'Team Member'}</h3>
                  <p className="text-xs text-purple-600 dark:text-purple-400 mt-0.5">{member.position || 'Position'}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-gray-50 dark:bg-gray-800 rounded-3xl max-w-md mx-auto">
              <Users className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Team Coming Soon</h3>
              <p className="text-sm text-gray-500 mt-1">Our team page is being updated.</p>
            </div>
          )}
        </section>

        {/* ====== TESTIMONIALS ====== */}
        <section className="mb-10 md:mb-14">
          <div className="text-center mb-8 md:mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Trusted by Candidates Worldwide</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">Real stories from people who found their dream opportunities</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-6xl mx-auto">
            {testimonials.map((t) => (
              <div key={t.id} className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5 md:p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all relative group">
                <div className="absolute top-3 right-3 text-purple-100 dark:text-purple-900/20 group-hover:text-purple-200 transition-colors">
                  <Quote className="w-6 h-6 md:w-8 md:h-8" />
                </div>
                <div className="flex gap-0.5 mb-3 md:mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 md:w-4 md:h-4 ${i < t.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-xs md:text-sm leading-relaxed mb-4 line-clamp-4">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-3 pt-3 md:pt-4 border-t border-gray-200 dark:border-gray-700">
                  <img src={t.image} alt={t.name} className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover ring-2 ring-purple-100 dark:ring-purple-900" />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-xs md:text-sm">{t.name}</p>
                    <p className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ====== CONTACT BAR ====== */}
        <section className="bg-gray-950 rounded-2xl md:rounded-3xl p-6 md:p-10 lg:p-14 text-center max-w-5xl mx-auto">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-white mb-2 md:mb-3">Get in Touch</h2>
          <p className="text-gray-400 text-sm mb-6 md:mb-8 max-w-md mx-auto">Have questions about opportunities? We're here to help.</p>
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-2 md:gap-3">
            <a href={`tel:${contact.phone || '+255613705957'}`} className="inline-flex items-center justify-center gap-2 bg-white/10 text-white px-4 md:px-5 py-2.5 md:py-3 rounded-xl font-medium hover:bg-white/20 transition-colors text-xs md:text-sm">
              <Phone className="w-3.5 md:w-4 h-3.5 md:h-4" /> {contact.phone || '+255 613 705 957'}
            </a>
            <a href={`mailto:${contact.email || 'dreamportltd@gmail.com'}`} className="inline-flex items-center justify-center gap-2 bg-white/10 text-white px-4 md:px-5 py-2.5 md:py-3 rounded-xl font-medium hover:bg-white/20 transition-colors text-xs md:text-sm">
              <Mail className="w-3.5 md:w-4 h-3.5 md:h-4" /> {contact.email || 'dreamportltd@gmail.com'}
            </a>
            <Link to="/opportunities" className="inline-flex items-center justify-center gap-2 bg-purple-600 text-white px-4 md:px-5 py-2.5 md:py-3 rounded-xl font-medium hover:bg-purple-700 transition-colors text-xs md:text-sm">
              Explore Opportunities <ArrowRight className="w-3.5 md:w-4 h-3.5 md:h-4" />
            </Link>
          </div>
        </section>

      </div>
    </div>
  )
}

export default About