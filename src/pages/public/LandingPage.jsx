import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { ArrowRight, Zap, Shield, Users, BarChart3, Code, Globe, Rocket } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { useAuthStore } from '../../stores/authStore'

// Import animated components
import ASCIIText from '../../components/animations/ASCIIText'
import ScrambledText from '../../components/animations/ScrambledText'
import TextType from '../../components/animations/TextType'
import ScrollFloat from '../../components/animations/ScrollFloat'
import DotGrid from '../../components/animations/DotGrid'

const LandingPage = () => {
  const navigate = useNavigate()
  const { isAuthenticated, isLoading } = useAuthStore()

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/dashboard')
    }
  }, [isAuthenticated, isLoading, navigate])

  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Lightning Fast",
      description: "Send requests in milliseconds with our optimized proxy system and real-time response handling."
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Enterprise Security",
      description: "Bank-level security with encrypted storage, 2FA, and comprehensive audit logs."
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Team Collaboration",
      description: "Share collections, environments, and workspaces with your team in real-time."
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Advanced Monitoring",
      description: "Monitor API uptime, performance, and error rates with detailed analytics."
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: "Code Generation",
      description: "Generate client code in 10+ languages including cURL, JavaScript, Python, and more."
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Global Testing",
      description: "Test APIs from multiple regions and simulate real-world network conditions."
    }
  ]


  return (
    <>
      <Helmet>
        <title>EdgeMan - Modern API Testing Platform</title>
        <meta name="description" content="A modern API testing workspace designed for developers who demand speed, reliability, and beautiful user experiences." />
      </Helmet>

      <div className="relative overflow-hidden">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
          {/* DotGrid Background */}
          <div className="absolute inset-0 opacity-30 dark:opacity-50">
            <DotGrid
              dotSize={4}
              gap={25}
              baseColor="#6366f1"
              activeColor="#8b5cf6"
              proximity={120}
              shockRadius={200}
              shockStrength={3}
              resistance={750}
              returnDuration={1.5}
            />
          </div>
          
          {/* ASCII Text Background */}
          <div className="absolute inset-0 opacity-5 dark:opacity-10">
            <ASCIIText 
              text="EDGEMAN"
              enableWaves={true}
              asciiFontSize={6}
              className="w-full h-full"
            />
          </div>
          
          {/* Gradient Orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-blue/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="space-y-8">
              {/* Main Heading */}
              <h1 className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white">
                <span className="block">Modern API</span>
                <span className="block text-gradient">Testing Platform</span>
              </h1>
              
              {/* Static Tagline */}
              <div className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 font-medium">
                EdgeMan - API Testing Platform
              </div>
              
              {/* Description with ScrambledText */}
              <div className="max-w-3xl mx-auto space-y-4">
                <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300">
                  <ScrambledText
                    radius={90}
                    duration={1}
                    speed={0.5}
                    trigger="view"
                    className="hover:text-neon-blue transition-colors duration-300"
                  >
                    A modern API testing workspace designed for developers who demand speed, reliability, and beautiful user experiences.
                  </ScrambledText>
                </p>
                
                <p className="text-lg text-gray-500 dark:text-gray-400">
                  <ScrambledText
                    radius={90}
                    duration={1.2}
                    speed={0.4}
                    trigger="view"
                    className="hover:text-neon-purple transition-colors duration-300"
                  >
                    Built with cutting-edge technology and designed for the modern developer workflow.
                  </ScrambledText>
                </p>
              </div>
              
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link
                  to="/signup"
                  className="group btn-neon text-lg px-8 py-4 flex items-center space-x-2 hover:scale-105 transform transition-all duration-300"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
                
                <Link
                  to="/features"
                  className="btn-ghost text-lg px-8 py-4 hover:scale-105 transform transition-all duration-300"
                >
                  Explore Features
                </Link>
              </div>
              
            </div>
          </div>
          
          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-gray-400 dark:border-gray-600 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-gray-400 dark:bg-gray-600 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-white dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <ScrollFloat animationDuration={1} className="inline-block">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                  Why Choose EdgeMan?
                </h2>
              </ScrollFloat>
              <ScrollFloat animationDuration={1} delay={0.2} className="inline-block">
                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                  Built for modern developers who need powerful tools without the complexity
                </p>
              </ScrollFloat>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <ScrollFloat
                  key={index}
                  animationDuration={1}
                  delay={index * 0.1}
                  direction="up"
                  distance={30}
                >
                  <div className="card-glass p-8 hover:scale-105 transform transition-all duration-300 group">
                    <div className="text-neon-blue mb-4 group-hover:scale-110 transition-transform duration-300">
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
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
        </section>

        {/* Demo Section */}
        <section className="py-24 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <ScrollFloat animationDuration={1}>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                  See It In Action
                </h2>
              </ScrollFloat>
              <ScrollFloat animationDuration={1} delay={0.2}>
                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                  Experience the power of modern API testing with our intuitive interface
                </p>
              </ScrollFloat>
            </div>
            
            <ScrollFloat animationDuration={1.2} delay={0.4}>
              <div className="relative max-w-5xl mx-auto">
                <div className="card-glass p-8 rounded-2xl overflow-hidden">
                  <div className="bg-gray-900 rounded-lg p-6 font-mono text-sm">
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-gray-400 ml-4">EdgeMan API Testing</span>
                    </div>
                    <div className="space-y-2">
                      <div className="text-green-400">GET https://api.example.com/users</div>
                      <div className="text-blue-400">Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...</div>
                      <div className="text-yellow-400">Content-Type: application/json</div>
                      <div className="text-gray-400">---</div>
                      <div className="text-green-400">✓ Status: 200 OK</div>
                      <div className="text-blue-400">✓ Response Time: 142ms</div>
                      <div className="text-purple-400">✓ Tests Passed: 5/5</div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollFloat>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-gray-900 dark:bg-black relative overflow-hidden">
          <div className="absolute inset-0 bg-neon-gradient opacity-10"></div>
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <ScrollFloat animationDuration={1}>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Ready to Transform Your API Testing?
              </h2>
            </ScrollFloat>
            <ScrollFloat animationDuration={1} delay={0.2}>
              <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
                Join thousands of developers who have already made the switch to EdgeMan
              </p>
            </ScrollFloat>
            <ScrollFloat animationDuration={1} delay={0.4}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link
                  to="/signup"
                  className="group btn-neon text-lg px-8 py-4 flex items-center space-x-2 hover:scale-105 transform transition-all duration-300"
                >
                  <Rocket className="w-5 h-5" />
                  <span>Start Free Trial</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
                <Link
                  to="/contact"
                  className="btn-ghost text-lg px-8 py-4 text-white border-white hover:bg-white hover:text-gray-900 transition-all duration-300"
                >
                  Contact Sales
                </Link>
              </div>
            </ScrollFloat>
          </div>
        </section>
      </div>
    </>
  )
}

export default LandingPage
