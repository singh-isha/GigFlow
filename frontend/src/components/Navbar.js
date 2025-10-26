'use client';

    import Link from 'next/link';
    import { useAuth } from '@/context/AuthContext';
    import { Fragment } from 'react'; // For dropdown menu
    import { Menu, Transition } from '@headlessui/react'; // For accessible dropdowns
    import { UserCircleIcon, ArrowRightOnRectangleIcon, ChevronDownIcon } from '@heroicons/react/24/solid';

    export default function Navbar() {
      const { isAuthenticated, user, logout, loading } = useAuth();

      return (
        <nav className="bg-gray-800 text-white shadow-md">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center py-4">
              {/* Left Side: Logo and Main Links */}
              <div className="flex items-center space-x-8">
                <Link href="/" className="text-2xl font-bold text-teal-400 hover:text-teal-300 transition-colors">
                  GIG-FLOW
                </Link>
                {isAuthenticated && (
                  <div className="hidden md:flex items-center space-x-4">
                    <Link href="/projects" className="hover:text-teal-400 transition-colors">
                      Your Projects
                    </Link>
                    <Link href="/bidding-history" className="hover:text-teal-400 transition-colors">
                      Bidding History
                    </Link>
                  </div>
                )}
              </div>

              {/* Right Side: Auth buttons or User Menu */}
              <div className="flex items-center space-x-4">
                {loading ? (
                  // Show a simple loading indicator while auth status is being checked
                  <div className="h-8 w-24 bg-gray-700 rounded-md animate-pulse"></div>
                ) : isAuthenticated ? (
                  <>
                    <Link href="/post-project" className="bg-teal-500 hover:bg-teal-600 px-4 py-2 rounded-md transition-colors font-semibold">
                      Post a Project
                    </Link>
                    {/* User Dropdown Menu */}
                    <Menu as="div" className="relative">
                      <div>
                        <Menu.Button className="flex items-center space-x-2 rounded-full p-1 hover:bg-gray-700">
                          <UserCircleIcon className="h-8 w-8 text-gray-400" />
                          <span className="hidden sm:inline">{user?.username || 'User'}</span>
                          <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                        </Menu.Button>
                      </div>
                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-100"
                        enterFrom="transform opacity-0 scale-95"
                        enterTo="transform opacity-100 scale-100"
                        leave="transition ease-in duration-75"
                        leaveFrom="transform opacity-100 scale-100"

                        leaveTo="transform opacity-0 scale-95"
                      >
                        <Menu.Items className="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                          <div className="py-1">
                            <Menu.Item>
                              {({ active }) => (
                                <Link
                                  href="/dashboard"
                                  className={`${
                                    active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                                  } block px-4 py-2 text-sm`}
                                >
                                  Dashboard
                                </Link>
                              )}
                            </Menu.Item>
                             <Menu.Item>
                              {({ active }) => (
                                <Link
                                  href="/wallet"
                                  className={`${
                                    active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                                  } block px-4 py-2 text-sm`}
                                >
                                  Wallet
                                </Link>
                              )}
                            </Menu.Item>
                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={logout}
                                  className={`${
                                    active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                                  } flex w-full items-center px-4 py-2 text-sm`}
                                >
                                  <ArrowRightOnRectangleIcon className="mr-2 h-5 w-5" />
                                  <span>Logout</span>
                                </button>
                              )}
                            </Menu.Item>
                          </div>
                        </Menu.Items>
                      </Transition>
                    </Menu>
                  </>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Link href="/login" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-md transition-colors">
                      Login
                    </Link>
                    <Link href="/register" className="bg-teal-500 hover:bg-teal-600 px-4 py-2 rounded-md transition-colors font-semibold">
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>
      );
    }