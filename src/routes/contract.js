const express = require('express');
const router = express.Router();
const contractHandler = require('../config/contractHandler');

/**
 * Utility function to safely convert objects with BigInt to JSON
 */
const safeJSON = (obj) => {
  return JSON.parse(JSON.stringify(obj, (key, value) => {
    if (typeof value === 'bigint') {
      return value.toString();
    }
    return value;
  }));
};

/**
 * @route    GET /api/contract/info
 * @desc     Get blockchain network and contract information
 * @access   public
 * @returns  {JSON} Network and contract info
 */
router.get('/info', async (req, res) => {
  try {
    // Initialize provider if not already done
    if (!contractHandler.provider) {
      contractHandler.initializeProvider();
    }

    const network = await contractHandler.getNetwork();
    const blockInfo = await contractHandler.getBlockInfo();

    const response = {
      success: true,
      data: {
        network: {
          name: network.name,
          chainId: network.chainId,
        },
        latestBlock: {
          number: blockInfo.number,
          timestamp: blockInfo.timestamp,
        },
      },
    };
    
    // Safely handle any BigInt values
    res.json(safeJSON(response));
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route    POST /api/contract/load
 * @desc     Load a smart contract with provided ABI
 * @access   public
 * @body     {string} contractAddress - Contract address
 * @body     {string} abiPath - Optional path to ABI file (defaults to data/items.json)
 * @returns  {JSON} Contract information
 */
router.post('/load', async (req, res) => {
  try {
    const { contractAddress, abiPath } = req.body;

    if (!contractAddress) {
      return res.status(400).json({
        success: false,
        error: 'contractAddress is required',
      });
    }

    // Initialize provider if not already done
    if (!contractHandler.provider) {
      contractHandler.initializeProvider();
    }

    // Load contract
    contractHandler.loadContractABI(contractAddress, abiPath);
    
    // Get contract info
    const contractInfo = await contractHandler.getContractInfo();

    res.json(safeJSON({
      success: true,
      message: 'Contract loaded successfully',
      data: contractInfo,
    }));
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route    GET /api/contract/balance/:address
 * @desc     Get ETH balance of an address
 * @access   public
 * @param    {string} address - Ethereum address
 * @returns  {JSON} Balance information
 */
router.get('/balance/:address', async (req, res) => {
  try {
    const { address } = req.params;

    if (!address) {
      return res.status(400).json({
        success: false,
        error: 'Address is required',
      });
    }

    // Initialize provider if not already done
    if (!contractHandler.provider) {
      contractHandler.initializeProvider();
    }

    const balanceInfo = await contractHandler.getBalance(address);

    res.json(safeJSON({
      success: true,
      data: balanceInfo,
    }));
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route    POST /api/contract/call
 * @desc     Call a read-only smart contract function
 * @access   public
 * @body     {string} contractAddress - Contract address
 * @body     {string} functionName - Function to call
 * @body     {array} args - Function arguments (optional)
 * @body     {string} abiPath - Optional path to ABI file
 * @returns  {JSON} Function call result
 */
router.post('/call', async (req, res) => {
  try {
    const { contractAddress, functionName, args = [], abiPath } = req.body;

    if (!contractAddress || !functionName) {
      return res.status(400).json({
        success: false,
        error: 'contractAddress and functionName are required',
      });
    }

    // Initialize provider if not already done
    if (!contractHandler.provider) {
      contractHandler.initializeProvider();
    }

    // Load contract if not already loaded or if different address
    if (!contractHandler.contract || contractHandler.contractAddress !== contractAddress) {
      contractHandler.loadContractABI(contractAddress, abiPath);
    }

    // Call the function
    const result = await contractHandler.callFunction(functionName, args);

    res.json(safeJSON({
      success: true,
      data: {
        contractAddress,
        functionName,
        args,
        result: typeof result === 'bigint' ? result.toString() : result,
      },
    }));
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route    GET /api/contract/uniswapApiTest
 * @desc     Test endpoint to fetch Uniswap Factory contract info
 * @access   public
 * @returns  {JSON} Uniswap factory information
 */
router.get('/uniswapApiTest', async (req, res) => {
  try {
    console.log('\n📱 UNISWAP API TEST ENDPOINT');
    console.log('================================\n');

    // Initialize provider if not already done
    if (!contractHandler.provider) {
      contractHandler.initializeProvider();
    }

    const uniswapFactoryAddress = process.env.UNISWAP_FACTORY_ADDRESS;

    if (!uniswapFactoryAddress) {
      return res.status(400).json({
        success: false,
        error: 'UNISWAP_FACTORY_ADDRESS not found in environment variables',
      });
    }

    console.log(`🔍 Testing Uniswap V2 Factory Contract`);
    console.log(`Address: ${uniswapFactoryAddress}\n`);

    // Get network info
    const network = await contractHandler.getNetwork();
    console.log('Network:', network.name, `(Chain ID: ${network.chainId})\n`);

    // Load Uniswap Factory ABI
    // Note: You need to place the Uniswap V2 Factory ABI in data/contract-abi.json
    contractHandler.loadContractABI(uniswapFactoryAddress);

    // Get contract info
    const contractInfo = await contractHandler.getContractInfo();
    console.log('✓ Contract deployed:', contractInfo.isDeployed, '\n');

    // Try to call some Uniswap factory functions
    let factoryData = {
      address: uniswapFactoryAddress,
      isDeployed: contractInfo.isDeployed,
    };

    // Try to call feeToSetter if available
    try {
      const feeToSetter = await contractHandler.callFunction('feeToSetter', []);
      factoryData.feeToSetter = feeToSetter;
      console.log('Fee To Setter:', feeToSetter, '\n');
    } catch (err) {
      console.log('⚠️  Could not fetch feeToSetter (ABI might not include it)\n');
    }

    // Try to call allPairsLength if available
    try {
      const allPairsLength = await contractHandler.callFunction('allPairsLength', []);
      factoryData.allPairsLength = allPairsLength.toString();
      console.log('Total Pairs in Factory:', allPairsLength.toString(), '\n');
    } catch (err) {
      console.log('⚠️  Could not fetch allPairsLength (ABI might not include it)\n');
    }

    console.log('================================\n');

    res.json(safeJSON({
      success: true,
      message: 'Uniswap Factory contract test completed successfully',
      data: factoryData,
    }));
  } catch (error) {
    console.error('❌ API Test Error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message,
      hint: 'Make sure to place the Uniswap V2 Factory ABI in data/contract-abi.json',
    });
  }
});

module.exports = router;
