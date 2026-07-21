import { Request, Response, NextFunction } from 'express';
import { Category } from '../models/Category';
import { Book } from '../models/Book';
import { AppError } from '../middleware/errorHandler';
import { createUniqueSlug } from '../utils/slugify';
import { getPagination, paginationResponse } from '../utils/pagination';

// GET /api/categories
export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ order: 1, name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/categories/:slug
export const getCategoryBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    res.status(200).json({
      success: true,
      data: { category },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/categories/:slug/books
export const getCategoryBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    const filter: any = { category: category._id, isApproved: true };

    const { course, semester, branch, language, isFree, sort } = req.query;
    if (course) filter.course = course;
    if (semester) filter.semester = parseInt(semester as string, 10);
    if (branch) filter.branch = branch;
    if (language) filter.language = language;
    if (isFree === 'true') filter.isFree = true;
    if (isFree === 'false') filter.isFree = false;

    const totalDocs = await Book.countDocuments(filter);
    const pagination = getPagination(req.query as any, totalDocs);

    let sortQuery: any = { createdAt: -1 };
    if (sort === 'rating') sortQuery = { averageRating: -1 };
    if (sort === 'downloads') sortQuery = { downloadCount: -1 };
    if (sort === 'title') sortQuery = { title: 1 };

    const books = await Book.find(filter)
      .populate('category', 'name slug icon')
      .sort(sortQuery)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        category,
        books,
        pagination: paginationResponse(pagination),
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/categories (admin only)
export const createCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, icon, description, parent, order } = req.body;

    const slug = await createUniqueSlug(name, Category);

    const category = await Category.create({
      name,
      slug,
      icon,
      description,
      parent,
      order: order || 0,
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { category },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/categories/:id (admin only)
export const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    if (req.body.name && req.body.name !== category.name) {
      req.body.slug = await createUniqueSlug(req.body.name, Category, category._id.toString());
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: { category: updatedCategory },
    });
  } catch (error) {
    next(error);
  }
};
