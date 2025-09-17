import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Scale,
    Shield,
    Users,
    Globe,
    Award,
    Target,
    Heart,
    TrendingUp,
    CheckCircle,
    Zap,
    Lock,
    BookOpen,
    Building,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Star,
    ArrowRight,
    Eye,
    Lightbulb,
    Handshake,
    FileText,
    Camera,
    Image,
    Upload,
    Brain,
    Database,
    Key,
    Clock
} from 'lucide-react';
import { BlogGrid } from '../components/BlogCard';
import axios from 'axios';

const Dashboard = () => {
    const [latestBlogs, setLatestBlogs] = useState([]);
    const [blogsLoading, setBlogsLoading] = useState(true);

    const API_BASE_URL = 'http://localhost:5000/api';

    // Fetch latest blogs for dashboard
    useEffect(() => {
        const fetchLatestBlogs = async () => {
            try {
                setBlogsLoading(true);
                const response = await axios.get(`${API_BASE_URL}/blogs?limit=6`);
                if (response.data.success) {
                    setLatestBlogs(response.data.blogs);
                }
            } catch (error) {
                console.error('Error fetching latest blogs:', error);
            } finally {
                setBlogsLoading(false);
            }
        };

        fetchLatestBlogs();
    }, []);

    const stats = [
        { label: 'Evidence Secured', value: '100,000+', icon: Shield },
        { label: 'Active Users', value: '5,000+', icon: Users },
        { label: 'Cases Processed', value: '25,000+', icon: FileText },
        { label: 'AI Enhancements', value: '50,000+', icon: Brain }
    ];

    const features = [
        {
            icon: Shield,
            title: 'Blockchain Security',
            description: 'Immutable evidence storage using blockchain technology to ensure authenticity and prevent tampering.'
        },
        {
            icon: Upload,
            title: 'Multi-Format Upload',
            description: 'Upload CCTV footage, images, documents, and audio files with automatic hash generation and IPFS storage.'
        },
        {
            icon: Key,
            title: 'Role-Based Access',
            description: 'Granular access control for law enforcement, forensic experts, and legal authorities with multi-factor authentication.'
        },
        {
            icon: Clock,
            title: 'Chain of Custody',
            description: 'Complete audit trail tracking every access, modification, and transfer of evidence with timestamp verification.'
        },
        {
            icon: Brain,
            title: 'AI Enhancement Tools',
            description: 'Advanced AI for image enhancement including super-resolution, noise reduction, and contrast adjustment for CCTV footage.'
        },
        {
            icon: Database,
            title: 'Decentralized Storage',
            description: 'Secure IPFS storage combined with blockchain hashes ensuring data availability and integrity without single points of failure.'
        }
    ];

    const benefits = [
        {
            icon: Target,
            title: 'Unbreakable Evidence Integrity',
            description: 'Cryptographic guarantees that evidence cannot be altered or manipulated once uploaded to the system.'
        },
        {
            icon: Zap,
            title: 'Lightning-Fast Processing',
            description: 'AI-powered analysis and enhancement tools that process evidence in seconds, not hours.'
        },
        {
            icon: Eye,
            title: 'Court-Admissible Results',
            description: 'Enhanced images and videos meet forensic standards and are legally admissible in court proceedings.'
        },
        {
            icon: Shield,
            title: 'Enterprise-Grade Security',
            description: 'Military-grade encryption, biometric authentication, and continuous security monitoring 24/7.'
        }
    ];

    const values = [
        {
            icon: Lock,
            title: 'Security First',
            description: 'Uncompromising security measures that protect sensitive evidence and maintain judicial integrity.'
        },
        {
            icon: Scale,
            title: 'Legal Compliance',
            description: 'Fully compliant with Indian evidence laws and international forensic standards.'
        },
        {
            icon: Users,
            title: 'Collaborative Justice',
            description: 'Seamless collaboration between all stakeholders in the criminal justice ecosystem.'
        },
        {
            icon: Lightbulb,
            title: 'Technological Innovation',
            description: 'Cutting-edge AI and blockchain solutions that redefine evidence management practices.'
        },
        {
            icon: Heart,
            title: 'Justice for All',
            description: 'Empowering law enforcement and judiciary with tools that ensure fair and swift justice delivery.'
        },
        {
            icon: Handshake,
            title: 'Trusted Partnership',
            description: 'Building trust through transparent processes and reliable technology that stands up in court.'
        }
    ];

    const howItWorks = [
        {
            step: 1,
            title: 'Upload Evidence',
            description: 'Securely upload CCTV footage, images, documents, or audio files through our intuitive interface.',
            icon: Upload
        },
        {
            step: 2,
            title: 'AI Enhancement',
            description: 'Our AI automatically analyzes and enhances low-quality evidence using advanced computer vision algorithms.',
            icon: Brain
        },
        {
            step: 3,
            title: 'Blockchain Verification',
            description: 'Evidence is stored on IPFS and its cryptographic hash is recorded on the blockchain for immutability.',
            icon: Shield
        },
        {
            step: 4,
            title: 'Access Control',
            description: 'Role-based permissions ensure only authorized personnel can access and interact with the evidence.',
            icon: Key
        },
        {
            step: 5,
            title: 'Chain of Custody',
            description: 'Every action is logged with timestamps creating an unbreakable audit trail for court admissibility.',
            icon: Clock
        }
    ];

    const requirements = [
        {
            title: 'For Law Enforcement Agencies',
            items: [
                'Official government ID (Police ID Card)',
                'Department authorization letter',
                'Agency registration certificate',
                'Contact information of department head',
                'Technical infrastructure assessment'
            ]
        },
        {
            title: 'For Forensic Laboratories',
            items: [
                'Forensic lab accreditation certificate',
                'Government recognition documents',
                'Qualified forensic expert credentials',
                'Laboratory infrastructure details',
                'Data security compliance certification'
            ]
        },
        {
            title: 'For Legal Authorities',
            items: [
                'Court or judiciary identification',
                'Official appointment documents',
                'Case jurisdiction verification',
                'Professional legal practice license',
                'Security clearance certificate'
            ]
        },
        {
            title: 'Technical Requirements',
            items: [
                'High-speed internet connection (50 Mbps minimum)',
                'Modern web browser (Chrome/Edge/Firefox latest)',
                'Minimum 8GB RAM for AI processing',
                'Secure device with antivirus protection',
                'VPN capability for secure connections'
            ]
        }
    ];

    const [showRequirements, setShowRequirements] = React.useState(false);

    const handleRoleRequest = () => {
        // Redirect to admin request form
        window.location.href = '/role-request';
    };

    const toggleRequirements = () => {
        setShowRequirements(!showRequirements);
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-orange-600 via-white to-green-600 py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="flex items-center justify-center mb-6">
                        <Scale className="w-16 h-16 text-orange-600 mr-4" />
                        <h1 className="text-5xl font-bold text-gray-900">LEGALVAULT</h1>
                    </div>
                    <p className="text-xl text-gray-700 max-w-3xl mx-auto mb-8">
                        Secure Blockchain-Based Digital Evidence Management System revolutionizing criminal investigations
                        through cutting-edge AI enhancement and unbreakable cryptographic security.
                    </p>
                    <div className="flex items-center justify-center space-x-4 text-sm text-gray-600 mb-8">
                        <span className="flex items-center">
                            <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                            Government of India Initiative
                        </span>
                        <span className="flex items-center">
                            <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                            Blockchain Secured
                        </span>
                        <span className="flex items-center">
                            <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                            AI-Powered Enhancement
                        </span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <button
                            onClick={handleRoleRequest}
                            className="bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center"
                        >
                            Request Admin Access
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </button>
                        <button
                            onClick={toggleRequirements}
                            className="bg-white text-orange-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center border-2 border-orange-600"
                        >
                            View Requirements
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </button>
                    </div>
                </div>
            </section>

            {/* Statistics Section */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, index) => {
                            const Icon = stat.icon;
                            return (
                                <div key={index} className="text-center">
                                    <div className="flex justify-center mb-4">
                                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                                            <Icon className="w-8 h-8 text-orange-600" />
                                        </div>
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                                    <div className="text-gray-600">{stat.label}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Latest Legal Articles Section - NEW */}
            <section className="py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Latest Legal Insights</h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Stay informed with expert analysis, case studies, and legal updates from India's top legal professionals
                        </p>
                    </div>

                    <BlogGrid posts={latestBlogs} loading={blogsLoading} />

                    <div className="text-center mt-8">
                        <Link
                            to="/blog"
                            className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
                        >
                            <BookOpen className="w-5 h-5" />
                            View All Articles
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Core Features</h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Advanced technology platform designed specifically for digital evidence management
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <div key={index} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                                    <div className="flex items-center mb-4">
                                        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                                            <Icon className="w-6 h-6 text-orange-600" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
                                    </div>
                                    <p className="text-gray-600">{feature.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Streamlined workflow from evidence upload to court presentation
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {howItWorks.map((step, index) => {
                            const Icon = step.icon;
                            return (
                                <div key={index} className="bg-white rounded-lg shadow-md p-6 text-center">
                                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Icon className="w-8 h-8 text-orange-600" />
                                    </div>
                                    <div className="text-3xl font-bold text-orange-600 mb-2">{step.step}</div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
                                    <p className="text-gray-600">{step.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Key Benefits</h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Transform your investigations with cutting-edge technology
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {benefits.map((benefit, index) => {
                            const Icon = benefit.icon;
                            return (
                                <div key={index} className="bg-white rounded-lg p-8 flex items-start space-x-4 shadow-sm">
                                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                                        <Icon className="w-6 h-6 text-orange-600" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-3">{benefit.title}</h3>
                                        <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section className="py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Core Values</h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Principles that guide our commitment to justice and technological excellence
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {values.map((value, index) => {
                            const Icon = value.icon;
                            return (
                                <div key={index} className="text-center">
                                    <div className="flex justify-center mb-4">
                                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                                            <Icon className="w-8 h-8 text-orange-600" />
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{value.title}</h3>
                                    <p className="text-gray-600">{value.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Requirements Modal */}
            {showRequirements && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-900">Access Requirements</h2>
                            <button
                                onClick={toggleRequirements}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-600 mb-6">
                                To ensure the security and integrity of our digital evidence management system, 
                                all users must meet specific requirements based on their role. Please review 
                                the documentation below to understand the necessary qualifications and technical 
                                specifications.
                            </p>
                            <div className="space-y-6">
                                {requirements.map((req, index) => (
                                    <div key={index} className="bg-gray-50 rounded-lg p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                            <Shield className="w-5 h-5 mr-2 text-orange-600" />
                                            {req.title}
                                        </h3>
                                        <ul className="space-y-2">
                                            {req.items.map((item, itemIndex) => (
                                                <li key={itemIndex} className="flex items-start">
                                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 mr-3 flex-shrink-0" />
                                                    <span className="text-gray-700">{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                                <h4 className="font-semibold text-blue-900 mb-2">Important Notes:</h4>
                                <ul className="text-sm text-blue-800 space-y-1">
                                    <li>• All documents must be current and valid</li>
                                    <li>• Technical verification may be required</li>
                                    <li>• Access approval takes 3-5 business days</li>
                                    <li>• Security training is mandatory for all users</li>
                                    <li>• Regular compliance audits are conducted</li>
                                </ul>
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg">
                            <div className="flex flex-col sm:flex-row gap-4 justify-end">
                                <button
                                    onClick={toggleRequirements}
                                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={handleRoleRequest}
                                    className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                                >
                                    Start Application Process
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Awards & Recognition */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Awards & Recognition</h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Industry-leading innovation in digital forensics and evidence management
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <Award className="w-16 h-16 text-orange-600 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Digital Forensics Excellence 2024</h3>
                            <p className="text-gray-600">Best Innovation in Evidence Technology</p>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <Star className="w-16 h-16 text-orange-600 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Blockchain Security Award</h3>
                            <p className="text-gray-600">Outstanding Security Implementation</p>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <Shield className="w-16 h-16 text-orange-600 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">National Cybersecurity Excellence</h3>
                            <p className="text-gray-600">Government Security Innovation</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Information */}
            <section className="py-16 bg-orange-600 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">Get Started Today</h2>
                        <p className="text-xl opacity-90 max-w-3xl mx-auto">
                            Ready to revolutionize your evidence management? Contact our team to learn more.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                        <div>
                            <Mail className="w-12 h-12 mx-auto mb-4 opacity-90" />
                            <h3 className="text-lg font-semibold mb-2">Email Us</h3>
                            <p className="opacity-90">info@legalvault.gov.in</p>
                            <p className="opacity-90">support@legalvault.gov.in</p>
                        </div>

                        <div>
                            <Phone className="w-12 h-12 mx-auto mb-4 opacity-90" />
                            <h3 className="text-lg font-semibold mb-2">Call Us</h3>
                            <p className="opacity-90">1800-123-LEGAL</p>
                            <p className="opacity-90">(24/7 Support)</p>
                        </div>

                        <div>
                            <MapPin className="w-12 h-12 mx-auto mb-4 opacity-90" />
                            <h3 className="text-lg font-semibold mb-2">Visit Us</h3>
                            <p className="opacity-90">Ministry of Law & Justice</p>
                            <p className="opacity-90">New Delhi, India</p>
                        </div>
                    </div>

                    <div className="text-center mt-12">
                        <button 
                            onClick={handleRoleRequest}
                            className="inline-flex items-center bg-white text-orange-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                        >
                            Request Access Now
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="flex items-center justify-center mb-4">
                        <Scale className="w-8 h-8 text-orange-600 mr-3" />
                        <span className="text-xl font-bold">LEGALVAULT</span>
                    </div>
                    <p className="text-gray-400 mb-4">
                        Secure Blockchain-Based Digital Evidence Management System | Government of India
                    </p>
                    <div className="flex justify-center space-x-6 text-sm text-gray-400">
                        <span>© 2025 Government of India</span>
                        <span>•</span>
                        <span>Ministry of Law & Justice</span>
                        <span>•</span>
                        <span>All Rights Reserved</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Dashboard;