import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Mail, Phone, MapPin, Send, MessageCircle, HelpCircle, Briefcase } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'
import ScrollFloat from '../../components/animations/ScrollFloat'

const ContactPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    
    try {
      console.log('📤 Submitting contact message:', data)
      
      // Save message to Supabase database
      if (!supabase) {
        throw new Error('Supabase is not configured. Please check your environment variables.')
      }
      
      const { data: message, error } = await supabase
        .from('contact_messages')
        .insert({
          name: data.name,
          email: data.email,
          company: data.company || null,
          subject: data.subject,
          message: data.message,
          status: 'new',
          priority: 'medium'
        })
        .select()
        .single()
      
      if (error) {
        console.error('❌ Supabase error:', error)
        throw error
      }
      
      console.log('✅ Message saved to database:', message)
      toast.success('Message sent successfully! We\'ll get back to you soon.')
      reset()
      
    } catch (error) {
      console.error('❌ Error sending message:', error)
      
      // Provide specific error messages
      if (error.message?.includes('relation "contact_messages" does not exist')) {
        toast.error('Database not properly configured. Please run the contact_messages_setup.sql script.')
      } else if (error.message?.includes('Supabase is not configured')) {
        toast.error('Please configure Supabase environment variables.')
      } else if (error.message?.includes('new row violates row-level security')) {
        toast.error('Database permissions not configured correctly.')
      } else {
        toast.error('Failed to send message. Please try again or contact support.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const contactMethods = [
    {
      icon: <Mail className="w-6 h-6" />,
      title: 'Email Us',
      description: 'Send us an email and we\'ll respond within 24 hours',
      contact: 'edgeman780@gmail.com',
      action: 'mailto:edgeman780@gmail.com'
    },
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: 'Live Chat',
      description: 'Chat with our support team in real-time',
      contact: 'Available 24/7',
      action: 'contact'
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: 'Call Us',
      description: 'Speak directly with our team',
      contact: '+91 1234567890',
      action: 'tel:+91 0987654321'
    }
  ]

  const supportOptions = [
    {
      icon: <HelpCircle className="w-8 h-8" />,
      title: 'General Support',
      description: 'Get help with using EdgeMan, troubleshooting, or general questions'
    },
    {
      icon: <Briefcase className="w-8 h-8" />,
      title: 'Sales Inquiry',
      description: 'Learn about our plans, pricing, or enterprise solutions'
    },
    {
      icon: <MessageCircle className="w-8 h-8" />,
      title: 'Feedback',
      description: 'Share your thoughts, suggestions, or feature requests'
    }
  ]

  return (
    <>
      <Helmet>
        <title>Contact Us | EdgeMan</title>
        <meta name="description" content="Get in touch with the EdgeMan team. We're here to help!" />
      </Helmet>

      <div className="py-24">
        {/* Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
          <ScrollFloat animationDuration={1}>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Get in Touch
            </h1>
          </ScrollFloat>
          <ScrollFloat animationDuration={1} delay={0.2}>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Have questions about EdgeMan? We're here to help. Reach out to our team and we'll get back to you as soon as possible.
            </p>
          </ScrollFloat>
        </div>

        {/* Contact Methods */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {contactMethods.map((method, index) => (
              <ScrollFloat
                key={method.title}
                animationDuration={1}
                delay={index * 0.1}
              >
                <a
                  href={method.action}
                  className="block bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center text-primary-600 dark:text-primary-400">
                        {method.icon}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {method.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {method.description}
                      </p>
                      <p className="text-primary-600 dark:text-primary-400 font-medium">
                        {method.contact}
                      </p>
                    </div>
                  </div>
                </a>
              </ScrollFloat>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <ScrollFloat animationDuration={1} delay={0.4}>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  Send us a Message
                </h2>
                
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Name */}
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <input
                      {...register('name', {
                        required: 'Name is required',
                        minLength: {
                          value: 2,
                          message: 'Name must be at least 2 characters',
                        },
                      })}
                      type="text"
                      id="name"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Your full name"
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address *
                    </label>
                    <input
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email address',
                        },
                      })}
                      type="email"
                      id="email"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="your@email.com"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  {/* Company */}
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Company
                    </label>
                    <input
                      {...register('company')}
                      type="text"
                      id="company"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Your company name"
                    />
                  </div>

                  {/* Subject */}
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Subject *
                    </label>
                    <select
                      {...register('subject', {
                        required: 'Please select a subject',
                      })}
                      id="subject"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="">Select a subject</option>
                      <option value="general">General Support</option>
                      <option value="sales">Sales Inquiry</option>
                      <option value="technical">Technical Issue</option>
                      <option value="feedback">Feedback</option>
                      <option value="partnership">Partnership</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.subject && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.subject.message}
                      </p>
                    )}
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Message *
                    </label>
                    <textarea
                      {...register('message', {
                        required: 'Message is required',
                        minLength: {
                          value: 10,
                          message: 'Message must be at least 10 characters',
                        },
                      })}
                      id="message"
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Tell us how we can help you..."
                    />
                    {errors.message && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    ) : (
                      <Send className="w-5 h-5 mr-2" />
                    )}
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>
            </ScrollFloat>

            {/* Support Options & Info */}
            <ScrollFloat animationDuration={1} delay={0.6}>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  How Can We Help?
                </h2>
                
                <div className="space-y-6 mb-12">
                  {supportOptions.map((option, index) => (
                    <div key={option.title} className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center text-primary-600 dark:text-primary-400">
                          {option.icon}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          {option.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300">
                          {option.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Office Info */}
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <MapPin className="w-5 h-5 mr-2" />
                    Our Office
                  </h3>
                  <div className="space-y-2 text-gray-600 dark:text-gray-300">
                    <p>EdgeMan Technologies Inc.</p>
                    <p>123 ABC Drive</p>
                    <p>Whiteflied</p>
                    <p>Bengluru</p>
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Business Hours
                    </h4>
                    <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                      <p>Monday - Friday: 9:00 AM - 6:00 PM PST</p>
                      <p>Saturday: 10:00 AM - 4:00 PM PST</p>
                      <p>Sunday: Closed</p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollFloat>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
          <ScrollFloat animationDuration={1}>
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                Quick answers to common questions
              </p>
            </div>
          </ScrollFloat>

          <div className="space-y-6">
            {[
              {
                question: 'How quickly do you respond to support requests?',
                answer: 'We typically respond to all support requests within 24 hours during business days. For urgent issues, we offer priority support for Pro and Enterprise customers.'
              },
              {
                question: 'Do you offer phone support?',
                answer: 'Yes, phone support is available for Pro and Enterprise customers. Free users can reach us via email and live chat.'
              },
              {
                question: 'Can I schedule a demo?',
                answer: 'Absolutely! We offer personalized demos for teams and organizations. Contact our sales team to schedule a demo that fits your needs.'
              },
              {
                question: 'Do you provide training or onboarding?',
                answer: 'Yes, we offer comprehensive onboarding and training sessions for Enterprise customers. We also have extensive documentation and video tutorials available for all users.'
              }
            ].map((faq, index) => (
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
      </div>
    </>
  )
}

export default ContactPage
