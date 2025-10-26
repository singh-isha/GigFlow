const Project = require('../models/Project');
const Bid = require('../models/Bid'); // We still need this for fetching bids
const fs = require('fs');
const path = require('path');

/**
 * @desc    Create a new project
 * @route   POST /api/projects
 * @access  Private
 */
const createProject = async (req, res) => {
  const { title, description, startingAmount, endTime } = req.body;
  try {
    if (!title || !description || !startingAmount || !endTime) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }
    const projectData = {
      owner: req.user._id,
      title,
      description,
      startingAmount: parseFloat(startingAmount),
      endTime: new Date(endTime),
    };
    if (req.file) {
      projectData.file = {
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileType: req.file.mimetype,
      };
    }
    const newProject = await Project.create(projectData);
    res.status(201).json(newProject);
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error('Error creating project:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get all active projects
 * @route   GET /api/projects
 * @access  Public
 */
const getActiveProjects = async (req, res) => {
  try {
    const projects = await Project.find({ status: 'active', endTime: { $gt: Date.now() } })
      .populate('owner', 'username')
      .populate('highestBid.bidder', 'username')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error('Error fetching active projects:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get a single project by ID (including its bids)
 * @route   GET /api/projects/:id
 * @access  Public
 */
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'username email')
      .populate('highestBid.bidder', 'username');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    const bids = await Bid.find({ project: project._id })
      .populate('bidder', 'username')
      .sort({ amount: -1 });
    res.json({ project, bids });
  } catch (error) {
    console.error('Error fetching project by ID:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ... other functions like getUserPostedProjects, getUserWonProjects, downloadProjectFile, archiveProject would stay here ...
// Let's add them for completeness

/**
 * @desc    Get projects posted by the current user
 * @route   GET /api/projects/my-posted
 * @access  Private
 */
const getMyPostedProjects = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id })
      .populate('highestBid.bidder', 'username')
      .populate('winner', 'username')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error('Error fetching user posted projects:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get projects won by the current user
 * @route   GET /api/projects/my-won
 * @access  Private
 */
const getMyWonProjects = async (req, res) => {
  try {
    const projects = await Project.find({ winner: req.user._id, status: 'sold' })
      .populate('owner', 'username')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error('Error fetching user won projects:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Download project file
 * @route   GET /api/projects/:id/file
 * @access  Private
 */
const downloadProjectFile = async (req, res) => {
    // This function remains the same as previously defined
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const isWinner = project.status === 'sold' && project.winner && project.winner.toString() === req.user._id.toString();
        const isOwner = project.owner.toString() === req.user._id.toString();

        if (!isWinner && !isOwner) {
            return res.status(403).json({ message: 'Access denied.' });
        }
        if (!project.file || !project.file.filePath) {
            return res.status(404).json({ message: 'No file associated with this project' });
        }
        if (!fs.existsSync(project.file.filePath)) {
            return res.status(404).json({ message: 'File not found on server' });
        }
        res.download(project.file.filePath, project.file.fileName);
    } catch (error) {
        console.error('Error downloading file:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
};


// Add this new function inside your projectController.js file

/**
 * @desc    Get active projects the user has bid on
 * @route   GET /api/projects/my-active-bids
 * @access  Private
 */
const getMyActiveBiddingProjects = async (req, res) => {
  try {
    const userId = req.user._id;

    // Step 1: Find all unique project IDs the user has ever bid on.
    const projectIdsUserBidOn = await Bid.distinct('project', { bidder: userId });

    // Step 2: Find which of those projects are currently active.
    const activeProjects = await Project.find({
      _id: { $in: projectIdsUserBidOn }, // Filter by projects user has bid on
      status: 'active',                 // Must be active
      endTime: { $gt: Date.now() }      // Bidding must not be over
    }).populate('owner', 'username')
      .populate('highestBid.bidder', 'username')
      .lean(); // .lean() returns plain JS objects, which is faster and easier to modify.

    if (activeProjects.length === 0) {
      return res.json([]); // Return an empty array if no such projects are found
    }
    
    // Step 3: Find the user's highest bid for EACH of these active projects.
    // We do this in a single query for performance instead of looping.
    const activeProjectIds = activeProjects.map(p => p._id);
    const myBidsOnActiveProjects = await Bid.find({
      bidder: userId,
      project: { $in: activeProjectIds }
    }).lean();

    // Create a map for easy lookup of a user's highest bid per project
    const myHighestBidsMap = myBidsOnActiveProjects.reduce((map, bid) => {
      const projectId = bid.project.toString();
      // If we haven't seen this project yet, or the current bid is higher, store it.
      if (!map[projectId] || bid.amount > map[projectId].amount) {
        map[projectId] = bid;
      }
      return map;
    }, {});
    
    // Step 4: Combine the project data with the user's specific bid data.
    const responseData = activeProjects.map(project => {
      const projectId = project._id.toString();
      return {
        ...project, // All the project details
        myLastBid: myHighestBidsMap[projectId] || null, // Add the user's highest bid info
        // The 'currentWinnerBid' is already included as 'highestBid' from the project model
      };
    });

    res.json(responseData);

  } catch (error) {
    console.error('Error fetching user active bidding projects:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createProject,
  getActiveProjects,
  getProjectById,
  getMyPostedProjects,
  getMyWonProjects,
  downloadProjectFile,
  getMyActiveBiddingProjects, // <-- Add the new function here
};