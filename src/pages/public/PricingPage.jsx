import { Link } from 'react-router-dom'
import { Check, Star, Zap, Users, Shield, BarChart3 } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import ScrollFloat from '../../components/animations/ScrollFloat'

const PricingPage = () => {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect for individual developers getting started',
      features: [
        '100 requests per month',
        '3 collections',
        '2 environments',
        'Basic monitoring',
        'Community support',
        'Export/Import collections'
      ],
      cta: 'Get Started Free',
      href: '/signup',
      popular: false,
      color: 'border-gray-200 dark:border-gray-700'
    },
    {
      name: 'Pro',
      price: '$12',
      period: 'per month',
      description: 'For professional developers and small teams',
      features: [
        'Unlimited requests',
        'Unlimited collections',
        'Unlimited environments',
        'Advanced monitoring',
        'Team collaboration (5 members)',
        'Priority support',
        'Custom domains',
        'Advanced analytics',
        'API documentation',
        'Mock servers'
      ],
      cta: 'Start Free Trial',
      href: '/signup?plan=pro',
      popular: true,
      color: 'border-primary-500 ring-2 ring-primary-500'
    },
    {
      name: 'Enterprise',
      price: '$49',
      period: 'per month',
      description: 'For large teams and organizations',
      features: [
        'Everything in Pro',
        'Unlimited team members',
        'SSO integration',
        'Advanced security',
        'Custom integrations',
        'Dedicated support',
        'SLA guarantee',
        'On-premise deployment',
        'Custom branding',
        'Advanced reporting'
      ],
      cta: 'Contact Sales',
      href: '/contact',
      popular: false,
      color: 'border-gray-200 dark:border-gray-700'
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
        <title>Pricing | EdgeMan</title>
        <meta name="description" content="Choose the perfect plan for your API testing needs" />
      </Helmet>

      <div className="py-24">
        {/* Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
          <ScrollFloat animationDuration={1}>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Simple, Transparent Pricing
            </h1>
          </ScrollFloat>
          <ScrollFloat animationDuration={1} delay={0.2}>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Choose the plan that fits your needs. Start free and scale as you grow.
            </p>
          </ScrollFloat>
        </div>

        {/* Pricing Cards */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <ScrollFloat
                key={plan.name}
                animationDuration={1}
                delay={index * 0.1}
              >
                <div className={`relative bg-white dark:bg-gray-800 rounded-2xl p-8 border-2 ${plan.color} ${
                  plan.popular ? 'scale-105' : ''
                } transition-all duration-300 hover:shadow-xl`}>
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center">
                        <Star className="w-4 h-4 mr-1" />
                        Most Popular
                      </span>
                    </div>
                  )}
                  
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {plan.name}
                    </h3>
                    <div className="mb-4">
                      <span className="text-4xl font-bold text-gray-900 dark:text-white">
                        {plan.price}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400 ml-2">
                        {plan.period}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300">
                      {plan.description}
                    </p>
                  </div>
                  
                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start">
                        <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 dark:text-gray-300">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  
                  <Link
                    to={plan.href}
                    className={`block w-full text-center py-3 px-6 rounded-lg font-medium transition-all duration-200 ${
                      plan.popular
                        ? 'bg-primary-600 hover:bg-primary-700 text-white'
                        : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </ScrollFloat>
            ))}
          </div>
        </div>

        {/* Features Comparison */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
          <ScrollFloat animationDuration={1}>
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Why Choose EdgeMan?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                Built for modern developers with enterprise-grade features
              </p>
            </div>
          </ScrollFloat>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Zap className="w-8 h-8" />,
                title: 'Lightning Fast',
                description: 'Optimized for speed with sub-100ms response times'
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: 'Enterprise Security',
                description: 'Bank-level security with SOC 2 compliance'
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: 'Team Collaboration',
                description: 'Real-time collaboration with your entire team'
              },
              {
                icon: <BarChart3 className="w-8 h-8" />,
                title: 'Advanced Analytics',
                description: 'Detailed insights and performance monitoring'
              }
            ].map((feature, index) => (
              <ScrollFloat
                key={feature.title}
                animationDuration={1}
                delay={index * 0.1}
              >
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full text-primary-600 dark:text-primary-400 mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {feature.description}
                  </p>
                </div>
              </ScrollFloat>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollFloat animationDuration={1}>
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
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
