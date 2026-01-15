# Blockchain Smart Contract Integration Guide

## 📋 Overview

This assessment demonstrates Node.js backend integration with Ethereum smart contracts using ethers.js. The project includes API endpoints to interact with blockchain data.

---

## 🚀 Quick Start

### 1. **Install Dependencies**

```bash
npm install
```

This will install `ethers` along with other dependencies.

### 2. **Configure Environment Variables**

The `.env` file is already configured with default values:

```env
PORT=3001
NODE_ENV=development

# Blockchain RPC Provider (Default: Ethereum Mainnet)
RPC_URL=https://eth.llamarpc.com

# Uniswap V2 Factory Contract Address (Ethereum Mainnet)
UNISWAP_FACTORY_ADDRESS=0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f
```

#### RPC Provider Options:

**Free Providers:**
- **Ethereum (LlamaRPC)**: `https://eth.llamarpc.com`
- **Ethereum (CloudFlare)**: `https://cloudflare-eth.com`

**Paid Providers (Faster, More Reliable):**
- **Infura**: `https://mainnet.infura.io/v3/YOUR_PROJECT_ID`
  - Sign up: https://infura.io
  
- **Alchemy**: `https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY`
  - Sign up: https://alchemy.com
  
- **QuickNode**: `https://eth-mainnet.quicknode.pro/YOUR_TOKEN`
  - Sign up: https://quicknode.com

### 3. **Add Smart Contract ABI**

For the test endpoint to work, you need to add the smart contract ABI to `data/items.json`:

#### Option A: Use Uniswap V2 Factory (Pre-configured)
The ABI is provided in `data/uniswap-abi.json`. You can use it or replace with your own.

#### Option B: Add Your Own Contract ABI
Simply replace the contents of `data/items.json` with your contract's ABI array.

**Example format:**
```json
[
  {
    "inputs": [],
    "name": "functionName",
    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  }
]
```

---

## 📡 API Endpoints

### **1. Get Network & Block Info**
```
GET /api/contract/info
```
Returns current blockchain network and latest block information.

**Example:**
```bash
curl http://localhost:3001/api/contract/info
```

**Response:**
```json
{
  "success": true,
  "data": {
    "network": {
      "name": "mainnet",
      "chainId": 1
    },
    "latestBlock": {
      "number": 19234567,
      "timestamp": "2024-01-15T10:30:45.000Z"
    }
  }
}
```

---

### **2. Load Smart Contract**
```
POST /api/contract/load
```
Load a smart contract by address and ABI.

**Request Body:**
```json
{
  "contractAddress": "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f",
  "abiPath": "data/contract-abi.json"
}
```

**Example (Windows PowerShell - Recommended):**
```powershell
$body = @{contractAddress='0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f'} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost:3001/api/contract/load" -Method POST -Body $body -ContentType 'application/json'
```

**Example (curl - Single line, Windows cmd.exe):**
```bash
curl -X POST http://localhost:3001/api/contract/load -H "Content-Type: application/json" -d "{\"contractAddress\":\"0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f\"}"
```

**Note**: On Windows cmd.exe, use `^` for line continuation instead of `\`:
```bash
curl -X POST http://localhost:3001/api/contract/load ^
  -H "Content-Type: application/json" ^
  -d "{\"contractAddress\":\"0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f\"}"
```

---

### **3. Get Address Balance**
```
GET /api/contract/balance/:address
```
Get ETH balance of any Ethereum address.

**Example:**
```bash
curl http://localhost:3001/api/contract/balance/0xd8dA6BF26964aF9D7eEd9e03E53415D37AA96045
```

**Response:**
```json
{
  "success": true,
  "data": {
    "address": "0xd8dA6BF26964aF9D7eEd9e03E53415D37AA96045",
    "balanceWei": "12345678900000000000",
    "balanceEth": "12.3456789"
  }
}
```

---

### **4. Call Contract Function**
```
POST /api/contract/call
```
Call any read-only (view/pure) smart contract function.

**Request Body:**
```json
{
  "contractAddress": "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f",
  "functionName": "allPairsLength",
  "args": [],
  "abiPath": "data/contract-abi.json"
}
```

**Example (Windows PowerShell - Recommended):**
```powershell
$body = @{
  contractAddress='0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f'
  functionName='allPairsLength'
  args=@()
} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost:3001/api/contract/call" -Method POST -Body $body -ContentType 'application/json'
```

**Example (curl - Single line):**
```bash
curl -X POST http://localhost:3001/api/contract/call -H "Content-Type: application/json" -d "{\"contractAddress\":\"0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f\",\"functionName\":\"allPairsLength\",\"args\":[]}"
```

**Note**: On Windows cmd.exe, use `^` for line continuation:
```bash
curl -X POST http://localhost:3001/api/contract/call ^
  -H "Content-Type: application/json" ^
  -d "{\"contractAddress\":\"0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f\",\"functionName\":\"allPairsLength\",\"args\":[]}"
```

---

### **5. Uniswap API Test (Main Assessment Endpoint)**
```
GET /api/contract/uniswapApiTest
```
Comprehensive test endpoint that fetches Uniswap V2 Factory contract information.

**Example:**
```bash
curl http://localhost:3001/api/contract/uniswapApiTest
```

**Console Output:**
```
📱 UNISWAP API TEST ENDPOINT
================================

🔍 Testing Uniswap V2 Factory Contract
Address: 0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f

🌐 Network Info: {
  name: 'mainnet',
  chainId: 1
}

✓ Provider initialized with RPC: https://eth.llamarpc.com
✓ Contract ABI loaded from: data/items.json
✓ Contract initialized at address: 0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f
✓ Contract deployed: true

📞 Calling function: feeToSetter()
✓ Result from feeToSetter: 0x1111111254fb6c44bac0bed2854e76f90643097d

📞 Calling function: allPairsLength()
✓ Result from allPairsLength: 1234567

Fee To Setter: 0x1111111254fb6c44bac0bed2854e76f90643097d

Total Pairs in Factory: 1234567

================================

Response:
{
  "success": true,
  "message": "Uniswap Factory contract test completed successfully",
  "data": {
    "address": "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f",
    "isDeployed": true,
    "feeToSetter": "0x1111111254fb6c44bac0bed2854e76f90643097d",
    "allPairsLength": "1234567"
  }
}
```

---

## 🏃 Running the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
node src/index.js
```

The server will start on the first available port (default: 3001).

---

## 💻 Testing on Windows

### Option 1: Browser (Easiest)
Simply visit the URLs in your browser:
- http://localhost:3001/api/contract/info
- http://localhost:3001/api/contract/uniswapApiTest
- http://localhost:3001/api/contract/balance/0xd8dA6BF26964aF9D7eEd9e03E53415D37AA96045

### Option 2: PowerShell (Recommended)
```powershell
# GET request
Invoke-WebRequest -Uri "http://localhost:3001/api/contract/info" | Select-Object -ExpandProperty Content

# POST request with proper JSON
$body = @{contractAddress='0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f'} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost:3001/api/contract/load" -Method POST -Body $body -ContentType 'application/json'
```

### Option 3: Batch Script
Run the provided test script:
```bash
test-api.bat
```

### Option 4: curl (Command Prompt)
**Important**: On Windows cmd.exe:
- Use `^` for line continuation instead of `\`
- Avoid multi-line curl commands (they won't work)

**Single-line curl example:**
```bash
curl http://localhost:3001/api/contract/info
curl http://localhost:3001/api/contract/uniswapApiTest
curl http://localhost:3001/api/contract/balance/0xd8dA6BF26964aF9D7eEd9e03E53415D37AA96045
```

---

## 📝 Smart Contract Examples

### **Ethereum Mainnet Contracts:**

| Contract | Address | Use Case |
|----------|---------|----------|
| **Uniswap V2 Factory** | `0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f` | DEX Factory |
| **USDC Token** | `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` | Stablecoin |
| **USDT Token** | `0xdAC17F958D2ee523a2206206994597C13D831ec7` | Stablecoin |
| **WETH Token** | `0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2` | Wrapped ETH |
| **DAI Token** | `0x6B175474E89094C44Da98b954EedeAC495271d0F` | Stablecoin |

### **ERC20 Token ABI (Minimal):**
```json
[
  {
    "inputs": [{"internalType": "address", "name": "account", "type": "address"}],
    "name": "balanceOf",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalSupply",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "decimals",
    "outputs": [{"internalType": "uint8", "name": "", "type": "uint8"}],
    "stateMutability": "view",
    "type": "function"
  }
]
```

---

## 🔍 How to Find ABI for Any Contract

1. **Etherscan.io**: Go to contract page → Click "Contract" tab → Copy ABI

   Example: https://etherscan.io/address/0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f#code

2. **GitHub**: Search for official repository and find ABI files

3. **NPM Packages**: Many projects publish ABIs as npm packages

---

## 🛠️ Project Structure

```
src/
├── index.js                    # Main server file
├── config/
│   └── contractHandler.js      # Contract interaction logic
└── routes/
    └── contract.js            # API endpoints
data/
├── items.json                 # Your contract ABI
└── uniswap-abi.json          # Uniswap V2 Factory ABI example
.env                           # Configuration (RPC URL, contract address)
```

---

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| **RPC_URL not found** | Check `.env` file has `RPC_URL` set |
| **ABI file not found** | Ensure `data/contract-abi.json` exists with valid ABI |
| **Invalid ABI format** | ABI must be an array or object with `"abi"` property |
| **Contract not deployed** | Verify contract address is correct for the network |
| **Function not found in ABI** | Ensure the function exists in the ABI you provided |
| **Rate limit errors** | Consider using a paid RPC provider (Infura, Alchemy) |
| **Bad address checksum** | Address validation is automatic - any valid address works |
| **Windows curl multiline fails** | Use `^` for continuation or write single-line commands |
| **'-H' is not recognized** | You're using backslash `\` on Windows cmd.exe - use PowerShell or `^` instead |

---

## 📚 Additional Resources

- **ethers.js Documentation**: https://docs.ethers.org/v6/
- **Etherscan**: https://etherscan.io/
- **Ethereum Documentation**: https://ethereum.org/en/developers/
- **Uniswap Documentation**: https://docs.uniswap.org/

---

## ✅ Assessment Checklist

- ✅ Created API endpoint: `/api/contract/uniswapApiTest`
- ✅ Integrated ethers.js for blockchain interaction
- ✅ Fetches smart contract data (Uniswap Factory)
- ✅ Logs results to console
- ✅ Handles errors gracefully
- ✅ Environment configuration in `.env`
- ✅ Clean, well-documented code
- ✅ Multiple utility endpoints available

---

**Ready to test? Run `npm run dev` and navigate to the endpoints above!**
