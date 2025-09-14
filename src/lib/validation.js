import Joi from 'joi';

class ValidationService {
  // Payment request validation schema
  static paymentRequestSchema = Joi.object({
    amount: Joi.number().positive().precision(2).max(10000).required(),
    phoneNumber: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required()
  });

  // Transfer validation schema
  static transferSchema = Joi.object({
    toWallet: Joi.string().length(44).pattern(/^[1-9A-HJ-NP-Za-km-z]+$/).required(),
    amount: Joi.number().positive().precision(2).max(10000).required()
  });

  // Offramp validation schema
  static offrampSchema = Joi.object({
    amount: Joi.number().positive().precision(2).max(10000).required(),
    bankAccount: Joi.object({
      accountNumber: Joi.string().pattern(/^\d{8,17}$/).required(),
      routingNumber: Joi.string().pattern(/^\d{9}$/).required(),
      accountType: Joi.string().valid('checking', 'savings').required(),
      accountHolderName: Joi.string().min(2).max(100).required()
    }).required()
  });

  // Validate payment request
  static validatePaymentRequest(data) {
    return this.paymentRequestSchema.validate(data);
  }

  // Validate transfer request
  static validateTransfer(data) {
    return this.transferSchema.validate(data);
  }

  // Validate offramp request
  static validateOfframp(data) {
    return this.offrampSchema.validate(data);
  }

  // Validate wallet address
  static validateWalletAddress(address) {
    if (!address || typeof address !== 'string') {
      return { error: 'Wallet address is required' };
    }

    if (address.length !== 44) {
      return { error: 'Invalid wallet address length' };
    }

    const base58Regex = /^[1-9A-HJ-NP-Za-km-z]+$/;
    if (!base58Regex.test(address)) {
      return { error: 'Invalid wallet address format' };
    }

    return { valid: true };
  }

  // Validate UUID
  static isValidUUID(uuid) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }

  // Sanitize phone number
  static sanitizePhoneNumber(phoneNumber) {
    // Remove all non-digit characters except +
    let sanitized = phoneNumber.replace(/[^\d+]/g, '');
    
    // Add +1 if it's a 10-digit US number
    if (sanitized.length === 10) {
      sanitized = '+1' + sanitized;
    } else if (sanitized.length === 11 && sanitized.startsWith('1')) {
      sanitized = '+' + sanitized;
    } else if (!sanitized.startsWith('+')) {
      sanitized = '+' + sanitized;
    }
    
    return sanitized;
  }

  // Validate email
  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate amount
  static validateAmount(amount) {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return { error: 'Amount must be a valid number' };
    }

    if (amount <= 0) {
      return { error: 'Amount must be positive' };
    }

    if (amount > 10000) {
      return { error: 'Amount cannot exceed $10,000' };
    }

    // Check for reasonable decimal places
    const decimalPlaces = (amount.toString().split('.')[1] || '').length;
    if (decimalPlaces > 2) {
      return { error: 'Amount cannot have more than 2 decimal places' };
    }

    return { valid: true };
  }

  // Sanitize input string
  static sanitizeString(input) {
    if (typeof input !== 'string') {
      return '';
    }
    
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .substring(0, 1000); // Limit length
  }

  // Validate signature
  static validateSignature(signature) {
    if (!signature || typeof signature !== 'string') {
      return { error: 'Signature is required' };
    }

    // Solana signatures are base58 encoded and typically 88 characters
    const base58Regex = /^[1-9A-HJ-NP-Za-km-z]+$/;
    if (!base58Regex.test(signature)) {
      return { error: 'Invalid signature format' };
    }

    return { valid: true };
  }

  // Rate limiting validation
  static validateRateLimit(ip, requests, windowMs) {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Filter requests within the time window
    const recentRequests = requests.filter(timestamp => timestamp > windowStart);
    
    return {
      valid: recentRequests.length < 100, // Max 100 requests per window
      count: recentRequests.length,
      resetTime: Math.min(...recentRequests) + windowMs
    };
  }

  // Validate bank account details
  static validateBankAccount(bankAccount) {
    const { accountNumber, routingNumber, accountType, accountHolderName } = bankAccount;

    if (!accountNumber || !routingNumber || !accountType || !accountHolderName) {
      return { error: 'All bank account fields are required' };
    }

    // Validate account number (8-17 digits)
    if (!/^\d{8,17}$/.test(accountNumber)) {
      return { error: 'Invalid account number format' };
    }

    // Validate routing number (9 digits)
    if (!/^\d{9}$/.test(routingNumber)) {
      return { error: 'Invalid routing number format' };
    }

    // Validate account type
    if (!['checking', 'savings'].includes(accountType)) {
      return { error: 'Account type must be checking or savings' };
    }

    // Validate account holder name
    if (accountHolderName.length < 2 || accountHolderName.length > 100) {
      return { error: 'Account holder name must be between 2 and 100 characters' };
    }

    return { valid: true };
  }
}

export default ValidationService;
