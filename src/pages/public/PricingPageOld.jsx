import { Link } from 'react-router-dom'
import { Check, Star, Zap, Users, Shield, BarChart3, Code } from 'lucide-react'
import { Helmet } from 'react-helmet-async'

const PricingPage = () => {
  const plans = [
    {
      name: 'Developer',
      price: '$0',
      period: '',
      description: 'For individuals and small projects getting started.',
      features: [
        'Unlimited API Requests',
        '1 Team Member',
        'Core Testing Features'
      ],
      cta: 'Get Started',
      href: '/auth/signup',
      popular: false,
      color: 'border-gray-600'
    },
    {
      name: 'Team',
      price: '$24',
      period: 'per user/month',
      description: 'For collaborative teams building modern APIs.',
      features: [
        'All features in Developer',
        'Up to 10 Team Members',
        'CI/CD Integrations',
        'Priority Support'
      ],
      cta: 'Get Started',
      href: '/checkout?plan=team',
      popular: true,
      color: 'border-purple-500'
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For organizations requiring advanced security and support.',
      features: [
        'All features in Team',
        'Unlimited Team Members',
        'Single Sign-On (SSO)',
        'Dedicated Support'
      ],
      cta: 'Contact sales',
      href: '/contact',
      popular: false,
      color: 'border-gray-600'
    }
  ]

  const faqs = [
    {
      question: 'Can I change my plan at any time?',
      answer: 'Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.'
    },
    {
      question: 'Is there a free trial?',
      answer: 'Yes, we offer a 14-day free trial for all paid plans. No credit card required to start.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, PayPal, and bank transfers for enterprise customers.'
    },
    {
      question: 'Can I cancel my subscription?',
      answer: 'Yes, you can cancel your subscription at any time. You\'ll continue to have access until the end of your billing period.'
    },
    {
      question: 'Do you offer discounts for students or nonprofits?',
      answer: 'Yes, we offer special pricing for students and nonprofit organizations. Contact us for more details.'
    }
  ]

  return (
    <>
      <Helmet>
        <title>Pricing | API LAB</title>
        <meta name="description" content="Choose the perfect plan for your API testing needs" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        {/* Navigation */}
        <nav className="fixed top-0 w-full z-50 bg-gray-900/80 backdrop-blur-md border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
                  <Code className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-bold text-xl">API LAB</span>
              </div>
              <div className="hidden md:flex items-center space-x-8">
                <Link to="/features" className="text-gray-300 hover:text-white transition-colors">Features</Link>
                <Link to="/pricing" className="text-white font-medium">Pricing</Link>
                <Link to="/docs" className="text-gray-300 hover:text-white transition-colors">Docs</Link>
                <Link to="/community" className="text-gray-300 hover:text-white transition-colors">Community</Link>
                <Link 
                  to="/auth/login" 
                  className="px-4 py-2 text-white border border-gray-600 rounded-lg hover:bg-gray-700 transition-all"
                >
                  Log In
                </Link>
                <Link 
                  to="/auth/signup" 
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="pt-24 pb-16">
          {/* Header */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Choose Your Plan
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Select the perfect plan to unlock your API potential. Switch to yearly billing and save 20%.
            </p>
            
            {/* Billing Toggle */}
            <div className="flex items-center justify-center space-x-4 mb-12">
              <span className="text-gray-300">Monthly</span>
              <div className="relative">
                <input type="checkbox" className="sr-only" />
                <div className="w-12 h-6 bg-gray-700 rounded-full cursor-pointer">
                  <div className="w-5 h-5 bg-cyan-500 rounded-full shadow-md transform transition-transform translate-x-0.5 translate-y-0.5"></div>
                </div>
              </div>
              <span className="text-gray-300">
                Annually 
                <span className="ml-2 px-2 py-1 bg-cyan-500/20 text-cyan-400 text-sm rounded-full">Save 20%</span>
              </span>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {plans.map((plan, index) => (
                <div
                  key={plan.name}
                  className={`relative bg-gray-800/50 backdrop-blur-md border rounded-2xl p-8 transition-all duration-300 hover:scale-105 ${
                    plan.popular 
                      ? 'border-purple-500 bg-gradient-to-b from-purple-900/20 to-gray-800/50' 
                      : 'border-gray-700'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                        Most popular
                      </span>
                    </div>
                  )}
                  
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {plan.name}
                    </h3>
                    <div className="mb-4">
                      <span className="text-4xl font-bold text-white">
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-gray-400 ml-2">
                          {plan.period}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-300 text-sm">
                      {plan.description}
                    </p>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <Check className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" />
                        <span className="text-gray-300 text-sm">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  
                  <Link
                    to={plan.href}
                    className={`block w-full text-center py-3 px-6 rounded-lg font-medium transition-all duration-200 ${
                      plan.popular
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600'
                        : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 border border-gray-600'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Features Comparison Table */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-white text-center mb-12">
              Compare All Features
            </h2>
            
            <div className="bg-gray-800/50 backdrop-blur-md border border-gray-700 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-4 px-6 text-gray-300 font-medium">FEATURE</th>
                      <th className="text-center py-4 px-6 text-gray-300 font-medium">DEVELOPER</th>
                      <th className="text-center py-4 px-6 text-gray-300 font-medium">TEAM</th>
                      <th className="text-center py-4 px-6 text-gray-300 font-medium">ENTERPRISE</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {/* Core Functionality */}
                    <tr className="border-b border-gray-700/50">
                      <td className="py-4 px-6 text-white font-medium bg-gray-700/30" colSpan="4">
                        Core Functionality
                      </td>
                    </tr>
                    <tr className="border-b border-gray-700/50">
                      <td className="py-3 px-6 text-gray-300">API Requests</td>
                      <td className="py-3 px-6 text-center text-gray-300">Unlimited</td>
                      <td className="py-3 px-6 text-center text-gray-300">Unlimited</td>
                      <td className="py-3 px-6 text-center text-gray-300">Unlimited</td>
                    </tr>
                    <tr className="border-b border-gray-700/50">
                      <td className="py-3 px-6 text-gray-300">Collections & Environments</td>
                      <td className="py-3 px-6 text-center text-gray-300">Unlimited</td>
                      <td className="py-3 px-6 text-center text-gray-300">Unlimited</td>
                      <td className="py-3 px-6 text-center text-gray-300">Unlimited</td>
                    </tr>
                    <tr className="border-b border-gray-700/50">
                      <td className="py-3 px-6 text-gray-300">API Documentation</td>
                      <td className="py-3 px-6 text-center">
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      </td>
                      <td className="py-3 px-6 text-center">
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      </td>
                      <td className="py-3 px-6 text-center">
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      </td>
                    </tr>
                    
                    {/* Collaboration */}
                    <tr className="border-b border-gray-700/50">
                      <td className="py-4 px-6 text-white font-medium bg-gray-700/30" colSpan="4">
                        Collaboration
                      </td>
                    </tr>
                    <tr className="border-b border-gray-700/50">
                      <td className="py-3 px-6 text-gray-300">Team Members</td>
                      <td className="py-3 px-6 text-center text-gray-300">1</td>
                      <td className="py-3 px-6 text-center text-gray-300">Up to 10</td>
                      <td className="py-3 px-6 text-center text-gray-300">Unlimited</td>
                    </tr>
                    <tr className="border-b border-gray-700/50">
                      <td className="py-3 px-6 text-gray-300">Shared Workspaces</td>
                      <td className="py-3 px-6 text-center text-gray-500">—</td>
                      <td className="py-3 px-6 text-center">
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      </td>
                      <td className="py-3 px-6 text-center">
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      </td>
                    </tr>
                    <tr className="border-b border-gray-700/50">
                      <td className="py-3 px-6 text-gray-300">Role-Based Access Control</td>
                      <td className="py-3 px-6 text-center text-gray-500">—</td>
                      <td className="py-3 px-6 text-center text-gray-500">—</td>
                      <td className="py-3 px-6 text-center">
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      </td>
                    </tr>
                    
                    {/* Support & Security */}
                    <tr className="border-b border-gray-700/50">
                      <td className="py-4 px-6 text-white font-medium bg-gray-700/30" colSpan="4">
                        Support & Security
                      </td>
                    </tr>
                    <tr className="border-b border-gray-700/50">
                      <td className="py-3 px-6 text-gray-300">Support</td>
                      <td className="py-3 px-6 text-center text-gray-300">Community</td>
                      <td className="py-3 px-6 text-center text-gray-300">Priority Email</td>
                      <td className="py-3 px-6 text-center text-gray-300">Dedicated Manager</td>
                    </tr>
                    <tr className="border-b border-gray-700/50">
                      <td className="py-3 px-6 text-gray-300">Single Sign-On (SSO)</td>
                      <td className="py-3 px-6 text-center text-gray-500">—</td>
                      <td className="py-3 px-6 text-center text-gray-500">—</td>
                      <td className="py-3 px-6 text-center">
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-6 text-gray-300">Audit Logs</td>
                      <td className="py-3 px-6 text-center text-gray-500">—</td>
                      <td className="py-3 px-6 text-center text-gray-500">—</td>
                      <td className="py-3 px-6 text-center">
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default PricingPage
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                Got questions? We've got answers.
              </p>
            </div>
          </ScrollFloat>

          <div className="space-y-8">
            {faqs.map((faq, index) => (
              <ScrollFloat
                key={index}
                animationDuration={1}
                delay={index * 0.1}
              >
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {faq.question}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {faq.answer}
                  </p>
                </div>
              </ScrollFloat>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 text-center">
          <ScrollFloat animationDuration={1}>
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-white">
              <h2 className="text-3xl font-bold mb-4">
                Ready to get started?
              </h2>
              <p className="text-xl text-primary-100 mb-8">
                Join thousands of developers who trust EdgeMan for their API testing needs.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/signup"
                  className="bg-white text-primary-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-200"
                >
                  Start Free Trial
                </Link>
                <Link
                  to="/contact"
                  className="border border-white text-white px-8 py-3 rounded-lg font-medium hover:bg-white/10 transition-colors duration-200"
                >
                  Contact Sales
                </Link>
              </div>
            </div>
          </ScrollFloat>
        </div>
      </div>
    </>
  )
}

export default PricingPage
