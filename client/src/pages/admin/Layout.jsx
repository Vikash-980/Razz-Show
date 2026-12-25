import React, { useEffect } from 'react'
import AdminNavbar from '../../components/admin/AdminNavbar'
import AdminSidebar from '../../components/admin/AdminSidebar'
import { Outlet } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import Loading from '../../components/Loading'

const Layout = () => {

  const {isAdmin, fetchIsAdmin} = useAppContext()

  useEffect(()=>{
    fetchIsAdmin()
  },[])

  return isAdmin ?  (
    <>
      <AdminNavbar />
      <div className='flex min-h-[calc(100vh-5rem)] flex-col md:min-h-0 md:flex-row'>
        <AdminSidebar />
        <main className='min-w-0 flex-1 px-4 py-6 sm:px-6 md:h-[calc(100vh-5.5rem)] md:overflow-y-auto md:px-10 md:py-10'>
            <Outlet />
        </main>
      </div>
    </>
  ) : <Loading />
}

export default Layout
