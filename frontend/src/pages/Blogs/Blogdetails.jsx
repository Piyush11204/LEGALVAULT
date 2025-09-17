import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
    Calendar, User, Clock, Eye, Share2, ArrowLeft, Tag, 
    Scale, BookOpen, ThumbsUp, MessageCircle, ExternalLink,
    Copy, Facebook, Twitter, Linkedin, Send, AlertCircle
} from 'lucide-react';

const Blogdetails = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [blog, setBlog] = useState(null);
    const [relatedBlogs, setRelatedBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [shareCount, setShareCount] = useState(0);
    const [showShareMenu, setShowShareMenu] = useState(false);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [commentError, setCommentError] = useState('');

    const API_BASE_URL = 'http://localhost:5000/api';

    useEffect(() => {
        fetchBlogDetails();
        // eslint-disable-next-line
    }, [slug]);

    const fetchBlogDetails = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/blogs/${slug}`);
            
            if (response.data.success) {
                const fetchedBlog = response.data.blog;
                setBlog(fetchedBlog);
                setRelatedBlogs(response.data.relatedBlogs || []);
                setLikeCount(fetchedBlog.likeCount || 0);
                setShareCount(fetchedBlog.shares || 0);
                setComments(fetchedBlog.comments || []);
                
                // Update page meta data
                if (fetchedBlog.metaTitle) {
                    document.title = fetchedBlog.metaTitle + ' - LEGALVAULT';
                }
                if (fetchedBlog.metaDescription) {
                    const metaDesc = document.querySelector('meta[name="description"]');
                    if (metaDesc) metaDesc.content = fetchedBlog.metaDescription;
                }
            }
        } catch (err) {
            setError('Failed to load blog post. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            // Optimistic update
            setLiked(!liked);
            setLikeCount(prev => liked ? prev - 1 : prev + 1);

            await axios.post(
                `${API_BASE_URL}/blogs/${blog._id}/like`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
        } catch (err) {
            // Revert on error
            setLiked(!liked);
            setLikeCount(prev => liked ? prev + 1 : prev - 1);
        }
    };

    const handleSubmitComment = async (e) => {
        e.preventDefault();
        setCommentError('');

        if (!newComment.trim()) {
            setCommentError('Comment cannot be empty');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            // Optimistic update
            const tempComment = {
                _id: Date.now(),
                user: { fullName: 'You' }, // Placeholder, backend will populate
                comment: newComment,
                commentedAt: new Date(),
                isApproved: false // Assuming needs approval
            };
            setComments(prev => [...prev, tempComment]);
            setNewComment('');

            const response = await axios.post(
                `${API_BASE_URL}/blogs/${blog._id}/comment`,
                { comment: newComment },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // Update with real comment from server if needed
            if (response.data.success) {
                setComments(response.data.blog.comments || comments);
            }
        } catch (err) {
            setCommentError('Failed to post comment. Please try again.');
            // Revert optimistic update if needed
        }
    };

    const handleShare = (platform) => {
        const url = encodeURIComponent(window.location.href);
        const title = encodeURIComponent(blog.title);
        const text = encodeURIComponent(blog.excerpt);

        let shareUrl = '';

        switch (platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
                break;
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
                break;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
                break;
            case 'copy':
                navigator.clipboard.writeText(window.location.href);
                alert('Link copied to clipboard!');
                return;
            default:
                return;
        }

        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400');
            setShareCount(prev => prev + 1);
        }
    };

    const formatDate = (dateString) => {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return new Date(dateString).toLocaleDateString('en-IN', options);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading article...</p>
                </div>
            </div>
        );
    }

    if (error || !blog) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <Scale className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Article Not Found</h1>
                    <p className="text-gray-600 mb-6">{error || 'This article could not be found.'}</p>
                    <Link 
                        to="/blog"
                        className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Blog
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Hero Section */}
            <div className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="mb-6">
                        <Link 
                            to="/blog"
                            className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to Articles
                        </Link>
                    </div>

                    {/* Category */}
                    <div className="flex items-center gap-3 mb-4">
                        <span className="bg-orange-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                            {blog.category}
                        </span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                        {blog.title}
                    </h1>

                    <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                        {blog.excerpt}
                    </p>

                    {/* Author and Meta Info */}
                    <div className="flex flex-wrap items-center gap-6 text-gray-500 mb-8">
                        <div className="flex items-center gap-2">
                            <User className="w-5 h-5" />
                            <span className="font-medium">{blog.author?.fullName || 'LEGALVAULT Team'}</span>
                            {blog.author?.role && (
                                <span className="text-sm">({blog.author.role})</span>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5" />
                            <span>{formatDate(blog.publishedAt || blog.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="w-5 h-5" />
                            <span>{blog.readTime || 5} min read</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Eye className="w-5 h-5" />
                            <span>{blog.views || 0} views</span>
                        </div>
                    </div>

                    {/* Engagement Buttons */}
                    <div className="flex items-center gap-4 mb-8">
                        <button
                            onClick={handleLike}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                                liked ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600 hover:bg-orange-100 hover:text-orange-600'
                            }`}
                        >
                            <ThumbsUp className="w-5 h-5" />
                            <span>{likeCount} Likes</span>
                        </button>
                        <button
                            onClick={() => setShowShareMenu(!showShareMenu)}
                            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-orange-100 hover:text-orange-600 transition-colors"
                        >
                            <Share2 className="w-5 h-5" />
                            <span>{shareCount} Shares</span>
                        </button>
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg">
                            <MessageCircle className="w-5 h-5" />
                            <span>{comments.length} Comments</span>
                        </div>
                    </div>

                    {showShareMenu && (
                        <div className="mb-8 p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                            <h4 className="text-sm font-medium text-gray-900 mb-3">Share this article</h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                <button
                                    onClick={() => handleShare('facebook')}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded text-sm w-full text-left"
                                >
                                    <Facebook className="w-4 h-4" />
                                    Facebook
                                </button>
                                <button
                                    onClick={() => handleShare('twitter')}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded text-sm w-full text-left"
                                >
                                    <Twitter className="w-4 h-4" />
                                    Twitter
                                </button>
                                <button
                                    onClick={() => handleShare('linkedin')}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded text-sm w-full text-left"
                                >
                                    <Linkedin className="w-4 h-4" />
                                    LinkedIn
                                </button>
                                <button
                                    onClick={() => handleShare('copy')}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded text-sm w-full text-left"
                                >
                                    <Copy className="w-4 h-4" />
                                    Copy Link
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Featured Image */}
            {blog.featuredImage?.url && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <img
                        src={blog.featuredImage.url}
                        alt={blog.title}
                        className="w-full h-auto max-h-[500px] object-cover rounded-xl shadow-lg"
                    />
                </div>
            )}

            {/* Main Content with Sidebar */}
            <div className="flex-grow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Article */}
                        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-8">
                            <div 
                                className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-a:text-orange-600 prose-blockquote:border-orange-600 prose-code:bg-gray-100"
                                dangerouslySetInnerHTML={{ __html: blog.content }}
                            />

                            {/* Cited Cases */}
                            {blog.citedCases && blog.citedCases.length > 0 && (
                                <div className="mt-12 p-6 bg-blue-50 rounded-lg border border-blue-200">
                                    <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                                        <Scale className="w-5 h-5" />
                                        Cited Cases
                                    </h3>
                                    <div className="space-y-3">
                                        {blog.citedCases.map((caseItem, index) => (
                                            <div key={index} className="bg-white p-4 rounded-lg border border-blue-100">
                                                <h4 className="font-medium text-gray-900">{caseItem.caseName}</h4>
                                                <p className="text-sm text-gray-600">
                                                    {caseItem.citation} ({caseItem.year}) - {caseItem.court}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Related Acts */}
                            {blog.relatedActs && blog.relatedActs.length > 0 && (
                                <div className="mt-8 p-6 bg-green-50 rounded-lg border border-green-200">
                                    <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
                                        <BookOpen className="w-5 h-5" />
                                        Related Acts & Sections
                                    </h3>
                                    <div className="space-y-3">
                                        {blog.relatedActs.map((act, index) => (
                                            <div key={index} className="bg-white p-4 rounded-lg border border-green-100">
                                                <h4 className="font-medium text-gray-900">{act.actName}</h4>
                                                {act.sections && act.sections.length > 0 && (
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        Sections: {act.sections.join(', ')}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tags */}
                            {blog.tags && blog.tags.length > 0 && (
                                <div className="mt-12 pt-8 border-t border-gray-200">
                                    <h3 className="text-sm font-medium text-gray-700 mb-3">Tags:</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {blog.tags.map((tag, index) => (
                                            <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-24 space-y-8">
                                {/* Author Bio */}
                                <div className="bg-white rounded-xl shadow-sm p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">About the Author</h3>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                                            <User className="w-6 h-6 text-gray-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-gray-900">{blog.author?.fullName || 'LEGALVAULT Team'}</h4>
                                            <p className="text-sm text-gray-600">{blog.author?.role || 'Legal Expert'}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        Experienced legal professional sharing insights on current legal matters.
                                    </p>
                                </div>

                                {/* Related Topics */}
                                {blog.legalTopics && blog.legalTopics.length > 0 && (
                                    <div className="bg-white rounded-xl shadow-sm p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Topics</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {blog.legalTopics.map((topic, index) => (
                                                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                                                    {topic}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Quick Actions */}
                                <div className="bg-white rounded-xl shadow-sm p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                                    <div className="space-y-2">
                                        <button 
                                            onClick={handleLike}
                                            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-50 rounded text-left"
                                        >
                                            <ThumbsUp className="w-5 h-5" />
                                            Like this article
                                        </button>
                                        <button 
                                            onClick={() => setShowShareMenu(true)}
                                            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-50 rounded text-left"
                                        >
                                            <Share2 className="w-5 h-5" />
                                            Share
                                        </button>
                                        <button 
                                            onClick={() => window.print()}
                                            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-50 rounded text-left"
                                        >
                                            <ExternalLink className="w-5 h-5" />
                                            Print
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Comments Section */}
            <div className="bg-gray-100 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8">Comments ({comments.length})</h2>
                    
                    {/* Existing Comments */}
                    <div className="space-y-6 mb-8">
                        {comments.length === 0 ? (
                            <p className="text-gray-600 text-center py-8">No comments yet. Be the first to comment!</p>
                        ) : (
                            comments.map((comment) => (
                                <div key={comment._id} className="bg-white rounded-lg shadow-sm p-6">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                            <User className="w-5 h-5 text-gray-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-gray-900">{comment.user?.fullName || 'Anonymous'}</h4>
                                            <p className="text-sm text-gray-500">
                                                {formatDate(comment.commentedAt)}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="text-gray-700">{comment.comment}</p>
                                    {!comment.isApproved && (
                                        <p className="text-sm text-yellow-600 mt-2 flex items-center gap-1">
                                            <AlertCircle className="w-4 h-4" />
                                            Pending approval
                                        </p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Add Comment Form */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add a Comment</h3>
                        <form onSubmit={handleSubmitComment}>
                            <textarea
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Write your comment here... (max 500 characters)"
                                maxLength={500}
                                rows={4}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 mb-4"
                            />
                            {commentError && (
                                <p className="text-red-600 text-sm mb-4 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {commentError}
                                </p>
                            )}
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                                >
                                    <Send className="w-4 h-4" />
                                    Post Comment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Related Articles */}
            {relatedBlogs.length > 0 && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8">Related Articles</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {relatedBlogs.map((relatedBlog, index) => (
                            <Link
                                key={index}
                                to={`/blog/${relatedBlog.slug}`}
                                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden"
                            >
                                {relatedBlog.featuredImage?.url ? (
                                    <img
                                        src={relatedBlog.featuredImage.url}
                                        alt={relatedBlog.title}
                                        className="w-full h-32 object-cover"
                                    />
                                ) : (
                                    <div className="h-32 bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                                        <Scale className="w-8 h-8 text-orange-600" />
                                    </div>
                                )}
                                <div className="p-4">
                                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                                        {relatedBlog.title}
                                    </h3>
                                    <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                                        {relatedBlog.excerpt}
                                    </p>
                                    <div className="flex items-center text-xs text-gray-500">
                                        <Clock className="w-3 h-3 mr-1" />
                                        <span>{relatedBlog.readTime || 5} min read</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div>
                            <h4 className="text-lg font-semibold mb-4">LEGALVAULT</h4>
                            <p className="text-sm text-gray-400">
                                Your trusted platform for legal insights and resources.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
                            <ul className="space-y-2 text-sm">
                                <li><Link to="/" className="text-gray-400 hover:text-white">Home</Link></li>
                                <li><Link to="/blog" className="text-gray-400 hover:text-white">Blog</Link></li>
                                <li><Link to="/about" className="text-gray-400 hover:text-white">About Us</Link></li>
                                <li><Link to="/contact" className="text-gray-400 hover:text-white">Contact</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold mb-4">Legal</h4>
                            <ul className="space-y-2 text-sm">
                                <li><Link to="/privacy" className="text-gray-400 hover:text-white">Privacy Policy</Link></li>
                                <li><Link to="/terms" className="text-gray-400 hover:text-white">Terms of Service</Link></li>
                                <li><Link to="/disclaimer" className="text-gray-400 hover:text-white">Disclaimer</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold mb-4">Connect</h4>
                            <div className="flex gap-4">
                                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                                    <Facebook className="w-6 h-6 text-gray-400 hover:text-white" />
                                </a>
                                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                                    <Twitter className="w-6 h-6 text-gray-400 hover:text-white" />
                                </a>
                                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                                    <Linkedin className="w-6 h-6 text-gray-400 hover:text-white" />
                                </a>
                            </div>
                        </div>
                    </div>
                    <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm text-gray-400">
                        © 2025 LEGALVAULT. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Blogdetails;