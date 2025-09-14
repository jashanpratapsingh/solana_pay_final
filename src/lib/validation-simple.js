// Simplified validation service without external dependencies

class ValidationService {
  // Validate payment request
  static validatePaymentRequest(data) {
    const { amount, phoneNumber } = data;
    
    // Validate amount
    const amountValidation = this.validateAmount(amount);
    if (!amountValidation.valid) {
      return { error: { details: [{ message: amountValidation.error }] } };
    }
    
    // Validate phone number
    if (!phoneNumber || typeof phoneNumber !== 'string') {
      return { error: { details: [{ message: 'Phone number is required' }] } };
    }
    
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber.replace(/[^\d+]/g, ''))) {
      return { error: { details: [{ message: 'Invalid phone number format' }] } };
    }
    
    return { 
      value: { 
        amount: parseFloat(amount), 
        phoneNumber: this.sanitizePhoneNumber(phoneNumber) 
      } 
    };
  }

  // Validate amount
  static validateAmount(amount) {
    if (typeof amount !== 'number' && typeof amount !== 'string') {
      return { error: 'Amount must be a valid number' };
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount)) {
      return { error: 'Amount must be a valid number' };
    }

    if (numAmount <= 0) {
      return { error: 'Amount must be positive' };
    }

    if (numAmount > 10000) {
      return { error: 'Amount cannot exceed $10,000' };
    }

    // Check for reasonable decimal places
    const decimalPlaces = (numAmount.toString().split('.')[1] || '').length;
    if (decimalPlaces > 2) {
      return { error: 'Amount cannot have more than 2 decimal places' };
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
}

module.exports = ValidationService;
