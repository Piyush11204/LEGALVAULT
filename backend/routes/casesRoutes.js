const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');

// Mock cases database for demonstration
const generateMockCases = (query, page = 1, limit = 20) => {
  const totalCases = 500; // Mock total cases
  const startIndex = (page - 1) * limit;
  const cases = [];

  const caseTemplates = [
    {
      type: 'criminal',
      courts: ['Supreme Court of India', 'Delhi High Court', 'Mumbai High Court', 'Kolkata High Court'],
      judges: ['Justice A.K. Sikri', 'Justice S.A. Nazeer', 'Justice D.Y. Chandrachud', 'Justice L. Nageswara Rao'],
      sections: ['Section 377 IPC', 'Section 420 IPC', 'Section 302 IPC', 'Section 498A IPC'],
      categories: ['Criminal Law', 'Constitutional Law', 'Civil Rights', 'Evidence Law']
    },
    {
      type: 'civil',
      courts: ['Supreme Court of India', 'Bombay High Court', 'Madras High Court', 'Karnataka High Court'],
      judges: ['Justice N.V. Ramana', 'Justice R.F. Nariman', 'Justice U.U. Lalit', 'Justice M.R. Shah'],
      sections: ['Article 21', 'Article 14', 'Article 19', 'Article 32'],
      categories: ['Property Law', 'Contract Law', 'Family Law', 'Constitutional Law']
    }
  ];

  for (let i = 0; i < limit && (startIndex + i) < totalCases; i++) {
    const caseIndex = startIndex + i + 1;
    const template = caseTemplates[i % 2];
    const court = template.courts[i % template.courts.length];
    const judge = template.judges[i % template.judges.length];
    const section = template.sections[i % template.sections.length];
    const category = template.categories[i % template.categories.length];
    
    const caseDate = new Date();
    caseDate.setDate(caseDate.getDate() - Math.floor(Math.random() * 365 * 5)); // Random date within 5 years

    cases.push({
      id: `CASE_${caseIndex.toString().padStart(6, '0')}`,
      title: `${query} - ${category} Case ${caseIndex}`,
      citation: `${caseDate.getFullYear()} ${court.includes('Supreme') ? 'SCC' : 'HC'} ${caseIndex}`,
      court: court,
      judges: [judge],
      date: caseDate.toISOString(),
      status: ['active', 'pending', 'closed'][i % 3],
      priority: ['high', 'medium', 'low'][i % 3],
      assignedTo: judge,
      createdDate: caseDate.toISOString().split('T')[0],
      lastUpdate: new Date().toISOString().split('T')[0],
      evidenceCount: Math.floor(Math.random() * 50) + 1,
      description: `This ${template.type} case involves ${query.toLowerCase()} and relates to ${section}. The matter was filed in ${court} and deals with important questions of ${category.toLowerCase()}. The case establishes significant precedents in Indian jurisprudence and has been cited in subsequent judgments.`,
      summary: `Case dealing with ${query} under ${section}. Court ruled on various legal aspects including evidence admissibility, constitutional validity, and procedural compliance.`,
      relevantSections: [section, 'Evidence Act', 'CrPC/CPC'],
      tags: [category, template.type.charAt(0).toUpperCase() + template.type.slice(1) + ' Law', 'Indian Law'],
      url: `https://indiankanoon.org/doc/${caseIndex * 12345}/`,
      score: Math.floor(Math.random() * 40) + 60, // Score between 60-100
      petitioner: `Petitioner ${caseIndex}`,
      respondent: `State/Respondent ${caseIndex}`,
      nextHearing: Math.random() > 0.7 ? new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : null
    });
  }

  return {
    cases,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalCases / limit),
      totalCases,
      hasNextPage: page < Math.ceil(totalCases / limit),
      hasPrevPage: page > 1
    }
  };
};

// Search cases with pagination
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    // Validate pagination parameters
    if (pageNum < 1 || limitNum < 1 || limitNum > 100) {
      return res.status(400).json({ message: 'Invalid pagination parameters' });
    }

    console.log(`Searching for cases: "${q}", Page: ${pageNum}, Limit: ${limitNum}`);

    // For now, always use mock data since Indian Kanoon API might not be accessible
    const result = generateMockCases(q, pageNum, limitNum);

    res.json({
      success: true,
      query: q,
      ...result,
      note: 'Showing sample legal cases for demonstration purposes'
    });

  } catch (error) {
    console.error('Cases search error:', error);
    
    // Fallback to basic mock data
    const { q = 'general', page = 1, limit = 20 } = req.query;
    const result = generateMockCases(q, parseInt(page), parseInt(limit));
    
    res.status(200).json({
      success: true,
      query: q,
      ...result,
      note: 'External API unavailable, showing sample cases',
      error: 'API temporarily unavailable'
    });
  }
});

// Get case details by ID
router.get('/case/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Generate detailed case information
    const caseDetail = {
      id,
      title: `Detailed Case Information - ${id}`,
      citation: `2024 SCC ${id.replace('CASE_', '')}`,
      court: 'Supreme Court of India',
      bench: ['Justice D.Y. Chandrachud', 'Justice P.S. Narasimha', 'Justice J.B. Pardiwala'],
      date: new Date().toISOString(),
      filingDate: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      category: 'Constitutional Law',
      petitioner: 'ABC Corporation',
      respondent: 'Union of India & Others',
      advocates: {
        petitioner: ['Senior Advocate A', 'Advocate B'],
        respondent: ['Attorney General', 'Additional Solicitor General']
      },
      summary: 'This case involves important questions of constitutional law and fundamental rights...',
      facts: 'The petitioner filed this case challenging the constitutional validity of certain provisions...',
      issues: [
        'Whether the impugned provision violates Article 14 of the Constitution?',
        'Whether the procedure prescribed is fair and reasonable?',
        'What is the scope of judicial review in this matter?'
      ],
      holdings: [
        'The Court held that the provision is constitutionally valid',
        'The procedure prescribed satisfies the requirements of Article 21',
        'Judicial review is available but limited in scope'
      ],
      relevantSections: ['Article 14', 'Article 21', 'Article 32'],
      precedents: [
        'Maneka Gandhi v. Union of India',
        'Kesavananda Bharati v. State of Kerala',
        'Basic Structure Doctrine'
      ],
      tags: ['Constitutional Law', 'Fundamental Rights', 'Judicial Review'],
      documents: [
        { name: 'Petition', type: 'PDF', size: '2.5 MB' },
        { name: 'Counter Affidavit', type: 'PDF', size: '1.8 MB' },
        { name: 'Written Arguments', type: 'PDF', size: '3.2 MB' }
      ],
      hearingHistory: [
        { date: '2024-01-15', type: 'Admission', judge: 'Justice D.Y. Chandrachud' },
        { date: '2024-02-20', type: 'Arguments', judge: 'Justice D.Y. Chandrachud' },
        { date: '2024-03-10', type: 'Final Arguments', judge: 'Justice D.Y. Chandrachud' }
      ],
      nextHearing: '2024-04-15',
      caseType: 'Writ Petition',
      urgency: 'medium',
      evidenceSubmitted: 15,
      witnessesExamined: 8
    };

    res.json(caseDetail);
  } catch (error) {
    console.error('Error fetching case details:', error);
    res.status(500).json({ message: 'Failed to fetch case details' });
  }
});

// Get case statistics
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const stats = {
      totalCases: 1250,
      activeCases: 450,
      pendingCases: 300,
      closedCases: 500,
      highPriority: 85,
      mediumPriority: 280,
      lowPriority: 85,
      byCategory: {
        'Criminal Law': 320,
        'Civil Law': 280,
        'Constitutional Law': 200,
        'Commercial Law': 180,
        'Family Law': 150,
        'Property Law': 120
      },
      byCourt: {
        'Supreme Court': 150,
        'High Courts': 800,
        'District Courts': 300
      },
      recentActivity: [
        { date: '2024-01-20', action: 'Case filed', count: 15 },
        { date: '2024-01-19', action: 'Hearings held', count: 23 },
        { date: '2024-01-18', action: 'Judgments delivered', count: 8 }
      ]
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching case statistics:', error);
    res.status(500).json({ message: 'Failed to fetch case statistics' });
  }
});

module.exports = router;