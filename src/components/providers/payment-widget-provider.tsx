/**
 * Payment Widget Provider
 * ----------------------
 * Provides configuration and context for the @paykit/react.
 * This component wraps the application with the necessary setup for cross-chain payments.
 * 
 * Features:
 * - Configures payment widget with wagmi wallet client
 * - Supports mainnet and testnet chains
 * - Integrates with Asty's wallet connection system
 * - Provides payment widget context to all child components
 * - Handles testnet/mainnet configuration
 * 
 * @see https://github.com/nirnaykulshreshtha/payment-widget
 */

"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useWalletClient, useAccount } from "wagmi"
import { PaymentWidgetProvider as BasePaymentWidgetProvider, } from "@paykit/react"
import type { SetupConfig } from "@paykit/react"
import { config as wagmiConfig } from "@/configs/wagmi"

import "@paykit/react/styles.css"

import { logger } from "@/lib/logger"

const defaultNative = (symbol: string, decimals = 18) => ({
  name: symbol,
  symbol,
  decimals,
});

/**
 * Payment Widget Provider component that configures the payment widget infrastructure
 * using wagmi's wallet client and account information.
 */
export function PaymentWidgetProvider({ children }: { children: React.ReactNode }) {
  logger.info("payment-widget:provider:render")

  const { data: rawWalletClient } = useWalletClient({ config: wagmiConfig })
  const { address, status } = useAccount({ config: wagmiConfig })
  const stableWalletRef = useRef<SetupConfig["walletClient"]>(null)
  const [walletEpoch, setWalletEpoch] = useState(0)

  useEffect(() => {
    const nextAddress = rawWalletClient?.account?.address
    const currentAddress = stableWalletRef.current?.account?.address

    if (!nextAddress) {
      if (status === "disconnected" && currentAddress) {
        stableWalletRef.current = null
        setWalletEpoch((epoch) => epoch + 1)
      }
      return
    }

    if (!currentAddress || currentAddress !== nextAddress) {
      stableWalletRef.current = rawWalletClient ?? null
      setWalletEpoch((epoch) => epoch + 1)
      return
    }

    // Same account (likely chain switch) – keep the previous stable reference.
    stableWalletRef.current = stableWalletRef.current ?? rawWalletClient ?? null
  }, [rawWalletClient, status])

  const setupConfig = useMemo<SetupConfig>(() => {

    const infuraApiKey = process.env.NEXT_PUBLIC_INFURA_API_KEY
    const config: SetupConfig = {
      supportedChains: [
        {
          chainId: 1,
          name: 'Ethereum',
          logoUrl: 'https://sepolia.etherscan.io/images/svg/brands/ethereum-original.svg',
          logoUrlDark: 'https://sepolia.etherscan.io/images/svg/brands/ethereum-original-light.svg',
          rpcUrl: process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL || `https://mainnet.infura.io/v3/${infuraApiKey}`,
          rpcWsUrl: process.env.NEXT_PUBLIC_ETHEREUM_WS_URL || `wss://mainnet.infura.io/ws/v3/${infuraApiKey}`,
          blockExplorerUrl: 'https://etherscan.io',
          nativeCurrency: defaultNative('ETH'),
      },
      {
          chainId: 8453,
          name: 'Base',
          logoUrl: 'https://basescan.org/assets/base/images/svg/logos/chain-light.svg?v=25.10.4.0',
          logoUrlDark: 'https://basescan.org/assets/base/images/svg/logos/chain-dark.svg?v=25.10.4.0',
          rpcUrl: process.env.NEXT_PUBLIC_BASE_RPC_URL || `https://base-mainnet.infura.io/v3/${infuraApiKey}`,
          rpcWsUrl: process.env.NEXT_PUBLIC_BASE_WS_URL || `wss://base-mainnet.infura.io/ws/v3/${infuraApiKey}`,
          blockExplorerUrl: 'https://basescan.org',
          nativeCurrency: defaultNative('ETH'),
      },
      {
          chainId: 42161,
          name: 'Arbitrum',
          logoUrl: 'https://arbiscan.io/assets/arbitrum/images/svg/logos/chain-light.svg?v=25.10.4.0',
          logoUrlDark: 'https://arbiscan.io/assets/arbitrum/images/svg/logos/chain-dark.svg?v=25.10.4.0',
          rpcUrl: process.env.NEXT_PUBLIC_ARBITRUM_RPC_URL || `https://arbitrum-mainnet.infura.io/v3/${infuraApiKey}`,
          rpcWsUrl: process.env.NEXT_PUBLIC_ARBITRUM_WS_URL || `wss://arbitrum-mainnet.infura.io/ws/v3/${infuraApiKey}`,
          blockExplorerUrl: 'https://arbiscan.io',
          nativeCurrency: defaultNative('ETH'),
      },
      {
          chainId: 56,
          name: 'BNB Smart Chain',
          logoUrl: 'https://bscscan.com/assets/bsc/images/svg/logos/chain-light.svg?v=25.10.4.0',
          logoUrlDark: 'https://bscscan.com/assets/bsc/images/svg/logos/chain-dark.svg?v=25.10.4.0',
          rpcUrl: process.env.NEXT_PUBLIC_BNB_RPC_URL || `https://bsc-mainnet.infura.io/v3/${infuraApiKey}`,
          rpcWsUrl: process.env.NEXT_PUBLIC_BNB_WS_URL || `wss://bsc-mainnet.infura.io/ws/v3/${infuraApiKey}`,
          blockExplorerUrl: 'https://bscscan.com',
          nativeCurrency: defaultNative('BNB', 18),
      },
      {
          chainId: 10,
          name: 'Optimism',
          logoUrl: 'https://optimistic.etherscan.io/assets/optimism/images/svg/logos/chain-light.svg?v=25.10.4.0',
          logoUrlDark: 'https://optimistic.etherscan.io/assets/optimism/images/svg/logos/chain-dark.svg?v=25.10.4.0',
            rpcUrl: process.env.NEXT_PUBLIC_OPTIMISM_RPC_URL || `https://optimism-mainnet.infura.io/v3/${infuraApiKey}`,
          rpcWsUrl: process.env.NEXT_PUBLIC_OPTIMISM_WS_URL || `wss://optimism-mainnet.infura.io/ws/v3/${infuraApiKey}`,
          blockExplorerUrl: 'https://optimistic.etherscan.io',
          nativeCurrency: defaultNative('ETH'),
      },
      {
          chainId: 137,
          name: 'Polygon',
          logoUrl: 'https://polygonscan.com/assets/poly/images/svg/logos/chain-light.svg?v=25.10.4.0',
          logoUrlDark: 'https://polygonscan.com/assets/poly/images/svg/logos/chain-dark.svg?v=25.10.4.0',
          rpcUrl: process.env.NEXT_PUBLIC_POLYGON_RPC_URL || `https://polygon-mainnet.infura.io/v3/${infuraApiKey}`,
          rpcWsUrl: process.env.NEXT_PUBLIC_POLYGON_WS_URL || `wss://polygon-mainnet.infura.io/ws/v3/${infuraApiKey}`,
          blockExplorerUrl: 'https://polygonscan.com',
          nativeCurrency: defaultNative('MATIC'),
      },
        ...(process.env.NEXT_PUBLIC_IS_TESTNET === "true" ? 
          [{
            chainId: 11155111, // Sepolia
            name: "Sepolia",
            rpcUrl: process.env.NEXT_PUBLIC_ETHEREUM_SEPOLIA_RPC_URL || `https://ethereum-sepolia.infura.io/v3/${infuraApiKey}`,
            rpcWsUrl: process.env.NEXT_PUBLIC_ETHEREUM_SEPOLIA_WS_URL || `wss://ethereum-sepolia.infura.io/ws/v3/${infuraApiKey}`,
            blockExplorerUrl: "https://sepolia.etherscan.io",
            nativeCurrency: {
              name: "Sepolia",
              symbol: "ETH",
              decimals: 18,
            },  
          },
          {
            chainId: 84532, // Base Sepolia
            name: "Base Sepolia",
            rpcUrl: process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL || `https://base-sepolia.infura.io/v3/${infuraApiKey}`,
            rpcWsUrl: process.env.NEXT_PUBLIC_BASE_SEPOLIA_WS_URL || `wss://base-sepolia.infura.io/ws/v3/${infuraApiKey}`,
            blockExplorerUrl: "https://sepolia.basescan.org",
            nativeCurrency: {
              name: "Base Sepolia",
              symbol: "ETH",
              decimals: 18,
            },  
          }]: []),
      ],
      walletClient: stableWalletRef.current || undefined,
      integratorId: process.env.NEXT_PUBLIC_ACROSS_INTEGRATOR_ID as `0x${string}` || `0x0001`,
      useTestnet: process.env.NEXT_PUBLIC_IS_TESTNET === "true",
      quoteRefreshMs: 45_000,
      showUnavailableOptions: false,
      wagmiConfig
    }

    logger.info("payment-widget:provider:config", {
      supportedChains: config.supportedChains.map((c) => c.chainId),
      hasWalletClient: Boolean(stableWalletRef.current),
      walletAddress: address,
    })

    return config
  }, [walletEpoch, address])

  return (
    <BasePaymentWidgetProvider setupConfig={setupConfig}>
      {children}
    </BasePaymentWidgetProvider>
  )
}

