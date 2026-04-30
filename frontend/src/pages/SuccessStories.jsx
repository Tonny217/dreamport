import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { Star, ArrowRight, Quote, Users } from 'lucide-react'

/**
 * Success Stories Page
 * Dynamic content from site settings, professional design
 */
function SuccessStories() {
  const { settings, loading } = useSiteSettings()
  const hero = settings?.hero || {}

  // Static testimonials (can be made dynamic later)
  const [testimonials] = useState([
    {
      id: 1,
      name: 'Sarah Mwangi',
      role: 'Nursing Student in Canada',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
      text: 'DreamPort helped me secure a scholarship to study nursing in Canada. The process was smooth and the team was incredibly supportive throughout.',
      rating: 5
    },
    {
      id: 2,
      name: 'James Ochieng',
      role: 'Software Engineer in UK',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      text: 'I landed my dream job as a software developer in London within 3 months of registering. The auto-matching feature is brilliant!',
      rating: 5
    },
    {
      id: 3,
      name: 'Amina Hassan',
      role: 'Researcher in Germany',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
      text: 'The DAAD scholarship application guidance was exceptional. I am now pursuing my PhD in Berlin thanks to DreamPort.',
      rating: 5
    },
    {
      id: 4,
      name: 'David Byamungu',
      role: 'Agricultural Specialist in Denmark',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
      text: 'Found an amazing opportunity in Denmark through DreamPort. The visa guidance and document verification made everything seamless.',
      rating: 4
    },
    {
      id: 5,
      name: 'Grace Kimaro',
      role: 'Hotel Manager in Dubai',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
      text: 'DreamPort connected me with a top hotel in Dubai. The support team helped me every step of the way. Highly recommended!',
      rating: 5
    },
    {
      id: 6,
      name: 'Erick Thomas',
      role: 'IT Specialist in Malaysia',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      text: 'The platform made it easy to find IT opportunities abroad. I secured a position in Malaysia within weeks.',
      rating: 4
    }
  ])

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="bg-gray-900 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Success Stories</h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Hear from candidates who achieved their dreams through DreamPort
          </p>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: '700+', label: 'Candidates Placed' },
              { value: '70+', label: 'Scholarships Secured' },
              { value: '15+', label: 'Countries' },
              { value: '92%', label: 'Success Rate' },
            ].map((stat, i) => (
              <div key={i}>
                <p className="text-3xl font-bold text-brand-600">{stat.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Grid */}
      <section className="py-16 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-shadow relative">
                {/* Quote Icon */}
                <div className="absolute top-4 right-4 text-brand-100 dark:text-brand-900/30">
                  <Quote className="w-10 h-10" />
                </div>
                
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < t.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
                  ))}
                </div>
                
                {/* Testimonial Text */}
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6 relative z-10">
                  "{t.text}"
                </p>
                
                {/* Author */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <img src={t.image} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{t.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-brand-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            {hero?.ctaTitle || 'Be Our Next Success Story'}
          </h2>
          <p className="text-brand-100 text-lg mb-8">
            Join thousands who have already found their dream opportunities
          </p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-brand-600 px-8 py-3.5 rounded-xl font-semibold hover:bg-gray-100 transition-colors shadow-lg">
            Start Your Journey <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default SuccessStories