const { ethers } = require('ethers');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

/**
 * Contract Handler Module
 * Handles blockchain smart contract interactions using ethers.js
 */

class ContractHandler {
  constructor() {
    this.provider = null;
    this.contract = null;
    this.contractAddress = null;
    this.abi = null;
  }

  /**
   * Initialize the provider
   */
  initializeProvider() {
    try {
      const rpcUrl = process.env.RPC_URL;
      if (!rpcUrl) {
        throw new Error('RPC_URL not found in environment variables');
      }
      
      this.provider = new ethers.JsonRpcProvider(rpcUrl);
      console.log('✓ Provider initialized with RPC:', rpcUrl);
      return this.provider;
    } catch (error) {
      console.error('❌ Error initializing provider:', error.message);
      throw error;
    }
  }

  /**
   * Load contract ABI from file
   * @param {string} contractAddress - Smart contract address
   * @param {string} abiPath - Path to ABI file (optional, defaults to data/contract-abi.json)
   */
  loadContractABI(contractAddress, abiPath = null) {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized. Call initializeProvider() first');
      }

      // Default to data/contract-abi.json
      const defaultPath = path.join(__dirname, '../../data/contract-abi.json');
      const filePath = abiPath || defaultPath;

      if (!fs.existsSync(filePath)) {
        throw new Error(`ABI file not found at: ${filePath}`);
      }

      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      
      // Extract ABI - handle different JSON structures
      this.abi = Array.isArray(data) ? data : (data.abi || data);

      if (!Array.isArray(this.abi)) {
        throw new Error('Invalid ABI format. Expected an array or object with "abi" property');
      }

      this.contractAddress = contractAddress;
      this.contract = new ethers.Contract(contractAddress, this.abi, this.provider);
      
      console.log('✓ Contract ABI loaded from:', filePath);
      console.log(`✓ Contract initialized at address: ${contractAddress}`);
      
      return this.contract;
    } catch (error) {
      console.error('❌ Error loading contract ABI:', error.message);
      throw error;
    }
  }

  /**
   * Get contract information
   */
  async getContractInfo() {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const code = await this.provider.getCode(this.contractAddress);
      const isDeployed = code !== '0x';

      return {
        address: this.contractAddress,
        isDeployed,
        byteCodeLength: code.length,
      };
    } catch (error) {
      console.error('❌ Error getting contract info:', error.message);
      throw error;
    }
  }

  /**
   * Call a read-only contract function
   * @param {string} functionName - Function name to call
   * @param {array} args - Function arguments
   */
  async callFunction(functionName, args = []) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      if (!this.contract[functionName]) {
        throw new Error(`Function "${functionName}" not found in contract ABI`);
      }

      console.log(`📞 Calling function: ${functionName}(${args.join(', ')})`);
      
      let result = await this.contract[functionName](...args);
      
      // Convert BigInt to string for JSON serialization
      if (typeof result === 'bigint') {
        result = result.toString();
      } else if (result && typeof result === 'object' && !Array.isArray(result)) {
        // Handle objects that might contain BigInt
        result = Object.fromEntries(
          Object.entries(result).map(([key, value]) => [
            key,
            typeof value === 'bigint' ? value.toString() : value
          ])
        );
      }
      
      console.log(`✓ Result from ${functionName}:`, result);
      
      return result;
    } catch (error) {
      console.error(`❌ Error calling function ${functionName}:`, error.message);
      throw error;
    }
  }

  /**
   * Get balance of an address
   * @param {string} address - Ethereum address
   */
  async getBalance(address) {
    try {
      // Convert address to proper checksum format
      let checksumAddress;
      try {
        checksumAddress = ethers.getAddress(address);
      } catch (checksumError) {
        // If checksum fails, try converting to lowercase and back
        checksumAddress = ethers.getAddress(address.toLowerCase());
      }
      
      const balance = await this.provider.getBalance(checksumAddress);
      const balanceInEth = ethers.formatEther(balance);
      
      console.log(`💰 Balance of ${checksumAddress}: ${balanceInEth} ETH`);
      
      return {
        address: checksumAddress,
        balanceWei: balance.toString(),
        balanceEth: balanceInEth,
      };
    } catch (error) {
      console.error('❌ Error getting balance:', error.message);
      throw error;
    }
  }

  /**
   * Get block information
   */
  async getBlockInfo(blockNumber = 'latest') {
    try {
      const block = await this.provider.getBlock(blockNumber);
      
      // Convert timestamp to ISO string safely
      const timestamp = block.timestamp ? new Date(Number(block.timestamp) * 1000).toISOString() : 'unknown';
      
      const blockInfo = {
        number: typeof block.number === 'bigint' ? Number(block.number) : block.number,
        timestamp: timestamp,
        gasUsed: typeof block.gasUsed === 'bigint' ? block.gasUsed.toString() : String(block.gasUsed),
        miner: block.miner || 'unknown',
        hash: block.hash || 'unknown',
      };
      
      console.log(`ℹ️  Block Info (${blockNumber}):`, blockInfo);
      
      return blockInfo;
    } catch (error) {
      console.error('❌ Error getting block info:', error.message);
      throw error;
    }
  }

  /**
   * Get current network
   */
  async getNetwork() {
    try {
      const network = await this.provider.getNetwork();
      
      console.log('🌐 Network Info:', {
        name: network.name,
        chainId: network.chainId,
      });
      
      return network;
    } catch (error) {
      console.error('❌ Error getting network:', error.message);
      throw error;
    }
  }
}

module.exports = new ContractHandler();
