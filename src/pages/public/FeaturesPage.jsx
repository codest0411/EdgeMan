import { 
  Send, 
  FolderOpen, 
  Database, 
  BarChart3, 
  Users, 
  Shield, 
  Code, 
  Globe, 
  Zap, 
  Clock,
  CheckCircle,
  Smartphone,
  Monitor,
  Tablet
} from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import ScrollFloat from '../../components/animations/ScrollFloat'

const FeaturesPage = () => {
  const features = [
    {
      icon: <Send className="w-8 h-8" />,
      title: 'Advanced Request Builder',
      description: 'Build complex API requests with our intuitive interface. Support for all HTTP methods, custom headers, authentication, and request bodies.',
      details: [
        'Visual request builder',
        'Multiple authentication methods',
        'Custom headers and parameters',
        'JSON, XML, form data support',
        'Pre-request scripts',
        'Environment variables'
      ]
    },
    {
      icon: <FolderOpen className="w-8 h-8" />,
      title: 'Smart Collections',
      description: 'Organize your API requests into collections. Share with your team, version control, and maintain your API documentation.',
      details: [
        'Nested folder structure',
        'Import/Export collections',
        'Version control integration',
        'Team sharing',
        'Auto-generated documentation',
        'Collection variables'
      ]
    },
    {
      icon: <Database className="w-8 h-8" />,
      title: 'Environment Management',
      description: 'Manage multiple environments seamlessly. Switch between development, staging, and production with a single click.',
      details: [
        'Multiple environments',
        'Variable inheritance',
        'Secure credential storage',
        'Environment switching',
        'Global variables',
        'Environment templates'
      ]
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: 'Real-time Monitoring',
      description: 'Monitor your APIs 24/7 with detailed analytics. Get alerts when something goes wrong and track performance over time.',
      details: [
        'Uptime monitoring',
        'Performance tracking',
        'Custom alerts',
        'Historical data',
        'Response time analysis',
        'Error rate monitoring'
      ]
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Team Collaboration',
      description: 'Work together with your team in real-time. Share collections, environments, and collaborate on API testing.',
      details: [
        'Real-time collaboration',
        'Team workspaces',
        'Role-based permissions',
        'Activity feeds',
        'Comment system',
        'Shared environments'
      ]
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Enterprise Security',
      description: 'Bank-level security with encryption, SSO, and compliance features. Your data is always protected.',
      details: [
        'End-to-end encryption',
        'SSO integration',
        'Two-factor authentication',
        'Audit logs',
        'Compliance ready',
        'Data residency options'
      ]
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: 'Code Generation',
      description: 'Generate client code in multiple programming languages. From cURL to Python, JavaScript, and more.',
      details: [
        '10+ programming languages',
        'Framework-specific code',
        'Copy-paste ready',
        'Custom templates',
        'SDK generation',
        'Documentation snippets'
      ]
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Global Testing',
      description: 'Test your APIs from multiple regions around the world. Simulate real-world conditions and latency.',
      details: [
        'Multiple test regions',
        'Latency simulation',
        'Geographic load testing',
        'CDN testing',
        'Network condition simulation',
        'Global performance insights'
      ]
    }
  ]

  const integrations = [
    { name: 'GitHub', logo: '⚡' },
    { name: 'Vercel', logo: '▲' },
    { name: 'Slack', logo: '💬' },
    { name: 'Discord', logo: '🎮' },
    { name: 'Notion', logo: '📝' },
    { name: 'Linear', logo: '📐' },
    { name: 'Figma', logo: '🎨' },
    { name: 'Docker', logo: '🐳' }
  ]

  return (
    <>
      <Helmet>
        <title>Features | EdgeMan</title>
        <meta name="description" content="Discover all the powerful features that make EdgeMan the best API testing platform" />
      </Helmet>

      <div className="py-24">
        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-24">
          <ScrollFloat animationDuration={1}>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Everything You Need for
              <span className="block text-gradient">API Testing</span>
            </h1>
          </ScrollFloat>
          <ScrollFloat animationDuration={1} delay={0.2}>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-12">
              From simple requests to complex workflows, EdgeMan provides all the tools you need to test, monitor, and document your APIs effectively.
            </p>
          </ScrollFloat>
          
          {/* Feature Stats */}
          <ScrollFloat animationDuration={1} delay={0.4}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {[
                { icon: <Zap className="w-6 h-6" />, stat: '< 100ms', label: 'Response Time' },
                { icon: <CheckCircle className="w-6 h-6" />, stat: '99.9%', label: 'Uptime' },
                { icon: <Globe className="w-6 h-6" />, stat: '15+', label: 'Global Regions' },
                { icon: <Users className="w-6 h-6" />, stat: '50K+', label: 'Developers' }
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-full text-primary-600 dark:text-primary-400 mb-3">
                    {item.icon}
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {item.stat}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </ScrollFloat>
        </div>

        {/* Features Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {features.map((feature, index) => (
              <ScrollFloat
                key={feature.title}
                animationDuration={1}
                delay={index * 0.1}
              >
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center text-primary-600 dark:text-primary-400">
                        {feature.icon}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        {feature.description}
                      </p>
                      <ul className="space-y-2">
                        {feature.details.map((detail, detailIndex) => (
                          <li key={detailIndex} className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </ScrollFloat>
            ))}
          </div>
        </div>

        {/* Responsive Design Section */}
        <div className="bg-gray-50 dark:bg-gray-800/50 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollFloat animationDuration={1}>
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  Works Everywhere
                </h2>
                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                  EdgeMan is fully responsive and works seamlessly across all devices and screen sizes.
                </p>
              </div>
            </ScrollFloat>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Monitor className="w-12 h-12" />,
                  title: 'Desktop',
                  description: 'Full-featured experience with advanced tools and multi-panel layouts'
                },
                {
                  icon: <Tablet className="w-12 h-12" />,
                  title: 'Tablet',
                  description: 'Optimized interface for touch interactions and medium screens'
                },
                {
                  icon: <Smartphone className="w-12 h-12" />,
                  title: 'Mobile',
                  description: 'Quick API testing on the go with mobile-optimized interface'
                }
              ].map((device, index) => (
                <ScrollFloat
                  key={device.title}
                  animationDuration={1}
                  delay={index * 0.2}
                >
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-white dark:bg-gray-800 rounded-2xl shadow-lg text-primary-600 dark:text-primary-400 mb-6">
                      {device.icon}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                      {device.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {device.description}
                    </p>
                  </div>
                </ScrollFloat>
              ))}
            </div>
          </div>
        </div>

        {/* Integrations Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <ScrollFloat animationDuration={1}>
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Integrates with Your Workflow
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-6">
                Connect EdgeMan with your favorite tools and services for a seamless development experience.
              </p>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 max-w-4xl mx-auto">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  EdgeMan seamlessly integrates with modern development tools including <strong>GitHub</strong> for version control, 
                  <strong>Vercel</strong> for deployment, <strong>Slack</strong> and <strong>Discord</strong> for team communication, 
                  <strong>Notion</strong> for documentation, <strong>Linear</strong> for project management, 
                  <strong>Figma</strong> for design collaboration, and <strong>Docker</strong> for containerization. 
                  These integrations enable you to incorporate API testing directly into your existing workflow, 
                  making it easier to maintain quality and consistency across your development pipeline.
                </p>
              </div>
            </div>
          </ScrollFloat>

          <ScrollFloat animationDuration={1} delay={0.2}>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6">
              {integrations.map((integration, index) => (
                <div
                  key={integration.name}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 text-center hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                  <div className="text-3xl mb-3">{integration.logo}</div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {integration.name}
                  </div>
                </div>
              ))}
            </div>
          </ScrollFloat>
        </div>

        {/* Performance Section */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <ScrollFloat animationDuration={1}>
              <h2 className="text-3xl font-bold text-white mb-6">
                Built for Performance
              </h2>
              <p className="text-xl text-primary-100 max-w-3xl mx-auto mb-12">
                EdgeMan is optimized for speed and reliability, ensuring your API testing workflow is never slowed down.
              </p>
            </ScrollFloat>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Zap className="w-8 h-8" />,
                  title: 'Lightning Fast',
                  description: 'Sub-100ms response times for all operations'
                },
                {
                  icon: <Shield className="w-8 h-8" />,
                  title: 'Highly Reliable',
                  description: '99.9% uptime with global redundancy'
                },
                {
                  icon: <Clock className="w-8 h-8" />,
                  title: 'Real-time Updates',
                  description: 'Instant synchronization across all devices'
                }
              ].map((item, index) => (
                <ScrollFloat
                  key={item.title}
                  animationDuration={1}
                  delay={index * 0.2}
                >
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full text-white mb-4">
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-primary-100">
                      {item.description}
                    </p>
                  </div>
                </ScrollFloat>
              ))}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <ScrollFloat animationDuration={1}>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              Ready to Experience EdgeMan?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Join thousands of developers who have made EdgeMan their go-to API testing platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/signup"
                className="btn-primary text-lg px-8 py-3"
              >
                Start Free Trial
              </a>
              <a
                href="/contact"
                className="btn-ghost text-lg px-8 py-3"
              >
                Schedule Demo
              </a>
            </div>
          </ScrollFloat>
        </div>
      </div>
    </>
  )
}

export default FeaturesPage
